"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLectura, getPerfil } from "@/lib/dal";
import { registrarEventoCompra } from "@/lib/eventos-compra";
import { crearLectura, manejarError, usuarioActual, type EstadoAccion } from "@/lib/lecturas/crear";
import { origenPendiente } from "@/lib/origen";
import { nuevaReferencia, pagosConfigurados } from "@/lib/pagos/bold";
import { proveedorInternacional } from "@/lib/pagos/internacional";
import { crearOrdenPaypal } from "@/lib/pagos/paypal";
import { tipoImagenReal } from "@/lib/seguridad";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Json } from "@/types/database";
import { separarSuerte } from "./anexo";
import { esSuerte, PAQUETE_SUERTE, SUERTE, suerteCompleta, TITULO_SUERTE, type EntradaSuerte, type ResultadoSuerte } from "./oferta";
import { abrirSiPagada, abrirSinPago, misSuertes, momentoActual, precioSuerte, suerteEncendida } from "./servidor";

const EXTENSION: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const TAMANO_MAX = 4 * 1024 * 1024;

/** Sube una foto al bucket privado. Devuelve la ruta o el código del error que explica el formulario. */
async function subir(foto: FormDataEntryValue | null, usuario: string): Promise<{ ruta: string } | { error: string }> {
  if (!(foto instanceof File) || foto.size === 0) return { error: "FOTO_FALTA" };
  if (foto.size > TAMANO_MAX) return { error: "FOTO_TAMANO" };
  // El tipo declarado lo controla el navegador: se comprueban los bytes reales.
  const real = tipoImagenReal(new Uint8Array(await foto.slice(0, 16).arrayBuffer()));
  if (!real || real !== foto.type || !EXTENSION[real]) return { error: "FOTO_FORMATO" };
  const ruta = `${usuario}/suerte-${crypto.randomUUID()}.${EXTENSION[real]}`;
  const { error } = await getSupabaseAdmin().storage.from("palmas").upload(ruta, foto, { contentType: real, upsert: false });
  if (error) {
    console.error("[suerte] subida fallida", error.message);
    return { error: "FOTO_SUBIR" };
  }
  return { ruta };
}

/** Sube la foto del vaso y crea la lectura con su primera parte. No cobra ni usa créditos. */
export async function accionFotoSuerte(_prev: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const { user } = await usuarioActual();
  const [perfil, momento, encendida] = await Promise.all([getPerfil(), momentoActual(), suerteEncendida()]);
  if (!perfil?.ilimitado) {
    if (!encendida || momento === "cerrada") return { error: "SUERTE_CERRADA" };
    if (momento === "antes") return { error: "SUERTE_ANTES" };
    const mias = await misSuertes(user.id);
    // Una foto que no se veía bien no gasta muestra; las que ya se pagaron tampoco cuentan.
    const sinPagar = mias.filter((l) => !suerteCompleta(l) && l.estado !== "error" && (l.estado !== "lista" || separarSuerte(l.interpretacion ?? "").legible));
    if (sinPagar.length >= SUERTE.muestrasPorCuenta || mias.length >= SUERTE.fotosPorCuenta) return { error: "SUERTE_TOPE" };
  }

  const principal = await subir(formData.get("foto"), user.id);
  if ("error" in principal) return principal;
  const segunda = formData.get("foto2");
  const extra = segunda instanceof File && segunda.size > 0 ? await subir(segunda, user.id) : null;
  const extras = extra && "ruta" in extra ? [extra.ruta] : [];
  const pregunta = String(formData.get("pregunta") ?? "").trim().slice(0, 300);
  let id: string;
  try {
    const entrada: EntradaSuerte = { foto: principal.ruta, ...(extras.length ? { fotosExtra: extras } : {}), ...(pregunta ? { pregunta } : {}), suerte: SUERTE.anio };
    id = await crearLectura({ tipo: "huevo", titulo: TITULO_SUERTE, entrada, resultado: {}, costo: 0 });
  } catch (e) {
    await getSupabaseAdmin().storage.from("palmas").remove([principal.ruta, ...extras]);
    return manejarError(e);
  }
  redirect(`/lecturas/${id}`);
}

/**
 * Paga la lectura completa de un vaso: en pesos con Bold en Colombia y en dólares con PayPal fuera, al precio de hoy. La
 * orden queda anotada en la lectura; cuando el pago se confirma (retorno o webhook), la lectura se abre sola.
 */
export async function accionPagarSuerte(formData: FormData) {
  const { user } = await usuarioActual();
  const id = String(formData.get("id") ?? "");
  const admin = getSupabaseAdmin();
  const leida = await getLectura(id);
  const l = leida?.usuario_id === user.id ? leida : null;
  if (!l || !esSuerte(l)) redirect("/suerte");
  const volver = `/lecturas/${l.id}`;
  // Ya pagada (o ya completa): nunca se cobra dos veces por el mismo vaso.
  if (l.estado !== "lista" || suerteCompleta(l) || !separarSuerte(l.interpretacion ?? "").legible) redirect(volver);
  if ((await abrirSiPagada(l)) || (await abrirSinPago(l))) redirect(volver);

  const [momento, encendida] = await Promise.all([momentoActual(), suerteEncendida()]);
  const precio = encendida && momento !== "antes" && momento !== "cerrada" ? await precioSuerte(momento) : null;
  if (!precio) redirect(`${volver}?pago=cerrado`);
  await registrarEventoCompra("toco_comprar", { paquete: PAQUETE_SUERTE, via: "lectura" });
  if (precio.moneda === "COP" && !pagosConfigurados()) redirect(`${volver}?pago=error`);

  const referencia = nuevaReferencia(user.id);
  const origen = (await origenPendiente())?.fuente;
  const { error } = await admin.from("ordenes").insert({
    usuario_id: user.id,
    paquete: PAQUETE_SUERTE,
    // La tabla pide al menos 1 crédito por orden: queda de regalo en la cuenta.
    creditos: 1,
    monto_centavos: precio.montoCentavos,
    moneda: precio.moneda,
    referencia,
    estado: "pendiente",
    ...(origen ? { origen } : {}),
  });
  if (error) {
    console.error("[suerte] no se pudo crear la orden", error.message);
    redirect(`${volver}?pago=error`);
  }
  // Antes de salir a pagar, la lectura sabe qué orden la abre. Si esto falla no se manda a nadie a pagar.
  const resultado = (l.resultado ?? {}) as ResultadoSuerte;
  const { error: errorLectura } = await admin
    .from("lecturas")
    .update({ resultado: { ...resultado, ordenes: [...(resultado.ordenes ?? []), referencia] } as Json })
    .eq("id", l.id);
  if (errorLectura) {
    console.error("[suerte] no se pudo anotar la orden", errorLectura.message);
    await admin.from("ordenes").update({ estado: "error" }).eq("referencia", referencia);
    redirect(`${volver}?pago=error`);
  }

  if (precio.moneda === "COP") {
    await registrarEventoCompra("abrio_pago", { paquete: PAQUETE_SUERTE, via: "bold" });
    redirect(`/creditos/pagar?ref=${encodeURIComponent(referencia)}`);
  }
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://miarcana.com").replace(/\/$/, "");
  const orden =
    proveedorInternacional(user.email) === "paypal"
      ? await crearOrdenPaypal({
          referencia,
          montoCentavos: precio.montoCentavos,
          descripcion: `Arcana · ${TITULO_SUERTE}, lectura completa`,
          urlRetorno: `${base}/api/pagos/paypal/retorno?ref=${encodeURIComponent(referencia)}`,
          urlCancelar: `${base}${volver}?pago=cancelado`,
          idioma: "es",
          pais: (await headers()).get("x-vercel-ip-country"),
        })
      : null;
  if (!orden) {
    await admin.from("ordenes").update({ estado: "error" }).eq("referencia", referencia);
    redirect(`${volver}?pago=error`);
  }
  await admin.from("ordenes").update({ transaccion_id: orden.id }).eq("referencia", referencia);
  await registrarEventoCompra("abrio_pago", { paquete: PAQUETE_SUERTE, via: "paypal" });
  redirect(orden.urlAprobar);
}
