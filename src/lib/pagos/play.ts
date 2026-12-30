import "server-only";
import { createSign } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { PAQUETE_SUELTA, PAQUETES } from "@/lib/creditos";

/**
 * Compras dentro de la app de Google Play (Trusted Web Activity con Play Billing): la web pide el pago con la
 * Digital Goods API y el Payment Request API («https://play.google.com/billing»), y el servidor:
 *  1. verifica el token de compra con la Google Play Developer API (cuenta de servicio en GOOGLE_PLAY_CUENTA, el
 *     JSON completo de la llave, con permiso para ver y administrar pedidos en Play Console);
 *  2. crea la orden (referencia «play-<orderId>», única: una compra nunca se acredita dos veces) y la acredita con
 *     acreditar_orden (incluye el bono de primera compra);
 *  3. consume la compra para que el mismo paquete se pueda volver a comprar.
 * Google cobra en la moneda de cada país (UPI en la India, saldo del celular en el Golfo…) y se queda con su comisión.
 */
export const PAQUETE_APP = "com.miarcana.app";

/** Productos «de una sola compra» (consumibles) creados en Play Console → Monetización → Productos integrados. */
export const PRODUCTOS_PLAY: Record<string, string> = {
  arcana_inicial: "inicial",
  arcana_buscador: "buscador",
  arcana_iniciado: "iniciado",
};

/**
 * La lectura suelta (primera compra) en la app. Va aparte de PRODUCTOS_PLAY porque no es un paquete más: solo se muestra a
 * quien le toca (sueltaEnApp). Mientras el producto no exista y esté activo en Play Console, la app no enseña nada.
 */
export const PRODUCTO_SUELTA_PLAY = "arcana_suelta";

/** El paquete que acredita cada producto de Play. Una lectura suelta ya cobrada se acredita siempre, aunque la prueba se apague. */
const paqueteDe = (sku: string) => (sku === PRODUCTO_SUELTA_PLAY ? PAQUETE_SUELTA : PAQUETES.find((p) => p.id === PRODUCTOS_PLAY[sku]));

export function playConfigurado() {
  return Boolean((process.env.GOOGLE_PLAY_CUENTA ?? "").trim());
}

interface CuentaServicio {
  client_email: string;
  private_key: string;
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

let tokenEnMemoria: { valor: string; hasta: number } | null = null;

/** Token OAuth de la cuenta de servicio (JWT firmado con su llave), guardado mientras vale. */
async function tokenGoogle(): Promise<string> {
  if (tokenEnMemoria && tokenEnMemoria.hasta > Date.now() + 60_000) return tokenEnMemoria.valor;
  const cuenta = JSON.parse(process.env.GOOGLE_PLAY_CUENTA ?? "{}") as CuentaServicio;
  if (!cuenta.client_email || !cuenta.private_key) throw new Error("GOOGLE_PLAY_CUENTA no es el JSON de una cuenta de servicio");
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const cuerpo = b64url(JSON.stringify({ iss: cuenta.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: "https://oauth2.googleapis.com/token", iat: ahora, exp: ahora + 3600 }));
  const firma = createSign("RSA-SHA256").update(`${cabecera}.${cuerpo}`).sign(cuenta.private_key);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${cabecera}.${cuerpo}.${b64url(firma)}` }),
    cache: "no-store",
  });
  const datos = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!res.ok || !datos.access_token) throw new Error(`Google OAuth: ${datos.error_description ?? res.status}`);
  tokenEnMemoria = { valor: datos.access_token, hasta: Date.now() + (datos.expires_in ?? 3600) * 1000 };
  return datos.access_token;
}

interface CompraProducto {
  purchaseState?: number; // 0 comprada, 1 cancelada, 2 pendiente
  consumptionState?: number; // 0 sin consumir, 1 consumida
  orderId?: string;
  purchaseTimeMillis?: string;
  regionCode?: string;
}

const base = (sku: string, token: string) =>
  `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PAQUETE_APP}/purchases/products/${encodeURIComponent(sku)}/tokens/${encodeURIComponent(token)}`;

export type ResultadoPlay = { ok: true; creditos: number; yaAcreditada: boolean } | { ok: false; motivo: "producto" | "pendiente" | "cancelada" | "verificacion" | "orden" };

/** Verifica, acredita (una sola vez) y consume una compra de la app. */
export async function acreditarCompraPlay(usuarioId: string, sku: string, token: string): Promise<ResultadoPlay> {
  const paquete = paqueteDe(sku);
  if (!paquete || !token || token.length > 2000) return { ok: false, motivo: "producto" };

  const acceso = await tokenGoogle();
  const res = await fetch(base(sku, token), { headers: { Authorization: `Bearer ${acceso}` }, cache: "no-store" });
  const compra = (await res.json().catch(() => ({}))) as CompraProducto & { error?: { message?: string } };
  if (!res.ok || !compra.orderId) {
    console.error("[play] verificación fallida", res.status, compra.error?.message);
    return { ok: false, motivo: "verificacion" };
  }
  if (compra.purchaseState === 2) return { ok: false, motivo: "pendiente" };
  if (compra.purchaseState !== 0) return { ok: false, motivo: "cancelada" };

  const admin = getSupabaseAdmin();
  const referencia = `play-${compra.orderId}`;
  const { data: previa } = await admin.from("ordenes").select("usuario_id, estado").eq("referencia", referencia).maybeSingle();
  let yaAcreditada = false;
  if (previa) {
    // La misma compra no se acredita dos veces, ni a otra cuenta.
    if (previa.usuario_id !== usuarioId) return { ok: false, motivo: "orden" };
    yaAcreditada = previa.estado === "aprobada";
  } else {
    const { error } = await admin.from("ordenes").insert({
      usuario_id: usuarioId,
      paquete: paquete.id,
      creditos: paquete.creditos,
      // Google cobra en la moneda de cada país; aquí queda el precio base en dólares como referencia.
      monto_centavos: paquete.precioUSDCentavos,
      moneda: "USD",
      referencia,
      estado: "pendiente",
      metodo_pago: "google_play",
      origen: "android",
    });
    if (error) {
      console.error("[play] no se pudo crear la orden", error.message);
      return { ok: false, motivo: "orden" };
    }
  }
  if (!yaAcreditada) {
    const { error } = await admin.rpc("acreditar_orden", { p_referencia: referencia, p_transaccion_id: compra.orderId, p_metodo_pago: "google_play" });
    if (error) {
      console.error("[play] no se pudo acreditar", error.message);
      return { ok: false, motivo: "orden" };
    }
  }
  // Consumir: así se puede volver a comprar el mismo paquete. Si falla, la app lo reintenta con listPurchases.
  if (compra.consumptionState !== 1) {
    const r = await fetch(`${base(sku, token)}:consume`, { method: "POST", headers: { Authorization: `Bearer ${acceso}` }, cache: "no-store" });
    if (!r.ok) console.error("[play] no se pudo consumir", r.status);
  }
  return { ok: true, creditos: paquete.creditos, yaAcreditada };
}
