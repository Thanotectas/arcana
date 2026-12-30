import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatoCOP, formatoUSD, PAQUETE_SUELTA } from "@/lib/creditos";
import { AJUSTE_SUELTA, estadoSuelta } from "@/lib/pagos/suelta";
import { ESTRELLA_SUELTA } from "@/lib/pagos/suelta-textos";
import { decidirSuelta, mercadoSuelta, MERCADOS_SUELTA, REGLA_SUELTA, VIA_APP, type Decision, type MercadoSuelta } from "@/lib/pagos/suelta-reglas";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { BotonEnviar } from "@/components/BotonEnviar";

export const metadata: Metadata = { title: "Lectura suelta (prueba)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const pedido = String(formData.get("mercado") ?? "");
  const clave = pedido === "golfo" ? pedido : mercadoSuelta(pedido);
  if (!clave) return;
  const { mercados, golfo } = await estadoSuelta();
  const encendidos = new Set<string>(golfo ? [...mercados, "golfo"] : mercados);
  if (formData.get("encender") === "1") encendidos.add(clave);
  else encendidos.delete(clave);
  const valor = [...encendidos].join(",");
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_SUELTA, valor, actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/oferta-suelta");
}

const TEXTO_DECISION: Record<Decision, { titulo: string; texto: string; tono: string }> = {
  midiendo: { titulo: "Midiendo", texto: "Todavía no hay suficientes personas para decidir.", tono: "text-texto" },
  seguir: { titulo: "Seguir midiendo", texto: `Resultado intermedio: se espera hasta ${REGLA_SUELTA.personasExtra} personas y se queda con ${REGLA_SUELTA.sirveExtra} compras o más.`, tono: "text-oro-suave" },
  sirve: { titulo: "Funciona: dejarla", texto: "Compra bastante más gente que antes. El siguiente paso es probar un precio más alto.", tono: "text-exito" },
  no_sirve: { titulo: "No funciona: apagarla", texto: "El precio no era lo que frenaba. Toca probar otra oferta u otro medio de pago.", tono: "text-peligro" },
  freno_pago: { titulo: "El freno es el pago: pausarla", texto: `${REGLA_SUELTA.pagosSinCerrar} personas abrieron el pago y ninguna terminó. Hay que arreglar el pago antes de seguir probando precios.`, tono: "text-peligro" },
};

const PASOS = [
  ["vieron", "Vieron la oferta"],
  ["tocaron", "Tocaron comprar"],
  ["abrieron", "Abrieron el pago"],
  ["pagaron", "Pagaron"],
] as const;
type Paso = (typeof PASOS)[number][0];
type Conteo = Record<Paso, Set<string>>;
const NOMBRE_MERCADO: Record<MercadoSuelta, string> = { ar: "Árabe", es: "Español" };
const vacio = (): Conteo => ({ vieron: new Set(), tocaron: new Set(), abrieron: new Set(), pagaron: new Set() });

/** Personas (no toques) de un mercado, por paso y por país. Con el tráfico de hoy caben de sobra en una consulta. */
async function calcular(mercado: MercadoSuelta) {
  const admin = getSupabaseAdmin();
  const [{ data: eventos, error: e1 }, { data: ordenes, error: e2 }] = await Promise.all([
    admin.from("eventos_compra").select("evento, usuario_id, pais").eq("paquete", PAQUETE_SUELTA.id).eq("idioma", mercado).or(`via.is.null,via.neq.${VIA_APP}`).not("usuario_id", "is", null).order("id", { ascending: false }).limit(1000),
    admin.from("ordenes").select("usuario_id, monto_centavos, moneda").eq("paquete", PAQUETE_SUELTA.id).eq("estado", "aprobada").eq("es_prueba", false).or("metodo_pago.is.null,metodo_pago.neq.google_play"),
  ]);
  if (e1 || e2) throw new Error((e1 ?? e2)!.message);
  const total = vacio();
  const paises = new Map<string, Conteo>();
  const paisDe = new Map<string, string>();
  const anotar = (paso: Paso, usuario: string, pais: string) => {
    if (!paises.has(pais)) paises.set(pais, vacio());
    paises.get(pais)![paso].add(usuario);
    total[paso].add(usuario);
  };
  for (const e of eventos ?? []) {
    const u = e.usuario_id!;
    const pais = paisDe.get(u) ?? e.pais ?? "?";
    paisDe.set(u, pais);
    if (e.evento === "vio_invitacion" || e.evento === "vio_paquetes") anotar("vieron", u, pais);
    if (e.evento === "toco_comprar") anotar("tocaron", u, pais);
    if (e.evento === "abrio_pago") anotar("abrieron", u, pais);
  }
  let cop = 0;
  let usd = 0;
  for (const o of ordenes ?? []) {
    // Las órdenes no guardan idioma: cuentan en el mercado donde la persona vio la oferta.
    if (!paisDe.has(o.usuario_id)) continue;
    anotar("pagaron", o.usuario_id, paisDe.get(o.usuario_id) ?? "?");
    if (o.moneda === "COP") cop += Number(o.monto_centavos) / 100;
    else usd += Number(o.monto_centavos);
  }
  // Cuántos de ellos compraron algo más después: es lo que de verdad paga la oferta.
  const { data: otras } = total.pagaron.size
    ? await admin.from("ordenes").select("usuario_id").in("usuario_id", [...total.pagaron]).neq("paquete", PAQUETE_SUELTA.id).eq("estado", "aprobada").eq("es_prueba", false)
    : { data: [] };
  return { total, paises: [...paises.entries()].sort((a, b) => b[1].vieron.size - a[1].vieron.size), cop, usd, volvieron: new Set((otras ?? []).map((o) => o.usuario_id)).size };
}

/** Lo que pasa dentro de la app de Google Play, por personas. Va aparte: cobra Google y no entra en la regla de la web. */
async function calcularApp() {
  const admin = getSupabaseAdmin();
  const [{ data: eventos, error: e1 }, { data: ordenes, error: e2 }] = await Promise.all([
    admin.from("eventos_compra").select("evento, usuario_id").eq("paquete", PAQUETE_SUELTA.id).eq("via", VIA_APP).not("usuario_id", "is", null).order("id", { ascending: false }).limit(1000),
    admin.from("ordenes").select("usuario_id").eq("paquete", PAQUETE_SUELTA.id).eq("estado", "aprobada").eq("es_prueba", false).eq("metodo_pago", "google_play"),
  ]);
  if (e1 || e2) throw new Error((e1 ?? e2)!.message);
  const personas = (evento: string) => new Set((eventos ?? []).filter((e) => e.evento === evento).map((e) => e.usuario_id)).size;
  return { vieron: personas("vio_paquetes"), tocaron: personas("toco_comprar"), pagaron: new Set((ordenes ?? []).map((o) => o.usuario_id)).size };
}

const n = (c: Conteo, p: Paso) => c[p].size;

async function Mercado({ mercado, activa }: { mercado: MercadoSuelta; activa: boolean }) {
  const d = await calcular(mercado);
  const td = TEXTO_DECISION[decidirSuelta({ vieron: n(d.total, "vieron"), abrieron: n(d.total, "abrieron"), pagaron: n(d.total, "pagaron"), hoy: fechaBogota() })];
  return (
    <section className="tarjeta space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">{NOMBRE_MERCADO[mercado]}</h2>
          <p className="text-sm text-texto-suave">
            Lectura estrella: {ESTRELLA_SUELTA[mercado]?.pagina} · <strong className={activa ? "text-exito" : "text-peligro"}>{activa ? "encendida" : "apagada"}</strong>
          </p>
        </div>
        <Interruptor clave={mercado} activo={activa} />
      </div>
      <div>
        <p className={`font-display text-2xl ${td.tono}`}>{td.titulo}</p>
        <p className="text-sm text-texto-suave">{td.texto}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PASOS.map(([p, nombre]) => (
          <div key={p}>
            <p className="font-display text-3xl font-semibold">{n(d.total, p)}</p>
            <p className="text-sm text-texto-suave">{nombre}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-texto-suave">
        Ventas: {[d.usd ? formatoUSD(d.usd) : "", d.cop ? formatoCOP(d.cop) : ""].filter(Boolean).join(" + ") || "ninguna"} · Compraron algo más después: {d.volvieron}
      </p>
      {d.paises.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-borde text-left text-texto-suave">
              <tr>
                <th className="px-2 py-2 font-normal">País</th>
                {PASOS.map(([p, nombre]) => <th key={p} className="px-2 py-2 text-right font-normal">{nombre}</th>)}
              </tr>
            </thead>
            <tbody>
              {d.paises.map(([pais, c]) => (
                <tr key={pais} className="border-b border-borde/50">
                  <td className="px-2 py-2">{pais}</td>
                  {PASOS.map(([p]) => <td key={p} className="px-2 py-2 text-right tabular-nums">{n(c, p) || "·"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Interruptor({ clave, activo }: { clave: string; activo: boolean }) {
  return (
    <form action={cambiar}>
      <input type="hidden" name="mercado" value={clave} />
      <input type="hidden" name="encender" value={activo ? "0" : "1"} />
      <BotonEnviar className={`boton ${activo ? "boton-secundario" : "boton-primario"}`}>{activo ? "Apagar" : "Encender"}</BotonEnviar>
    </form>
  );
}

/** Prueba «lectura suelta»: interruptor, embudo por personas y decisión de cada mercado, con la regla fijada antes de empezar. */
export default async function PaginaOfertaSuelta() {
  await requerirAdmin();
  const [{ mercados, golfo }, app] = await Promise.all([estadoSuelta(), calcularApp()]);
  const r = REGLA_SUELTA;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Lectura suelta (prueba)</h1>
        <p className="mt-2 text-texto-suave">
          A quien se queda sin créditos y nunca ha comprado se le ofrece una sola lectura de hasta 5 créditos por {formatoUSD(PAQUETE_SUELTA.precioUSDCentavos)} ({formatoCOP(PAQUETE_SUELTA.precioCOP)} en Colombia), junto al paquete Inicial. Apagarla la quita al instante, y quien ya pagó conserva sus créditos.
        </p>
      </div>
      {MERCADOS_SUELTA.map((m) => <Mercado key={m} mercado={m} activa={mercados.includes(m)} />)}
      <section className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-md">
          <h2 className="font-display text-xl">Países del Golfo</h2>
          <p className="text-sm text-texto-suave">
            Cuesta {formatoUSD(precioUSDPara(PAQUETE_SUELTA.precioUSDCentavos, "SA"))} en Arabia Saudita, Baréin y Omán, y {formatoUSD(precioUSDPara(PAQUETE_SUELTA.precioUSDCentavos, "AE"))} en Emiratos, Kuwait y Catar ·{" "}
            <strong className={golfo ? "text-exito" : "text-peligro"}>{golfo ? "encendida" : "apagada"}</strong>
          </p>
        </div>
        <Interruptor clave="golfo" activo={golfo} />
      </section>
      <section className="tarjeta p-5">
        <h2 className="font-display text-xl">En la app de Android</h2>
        <p className="text-sm text-texto-suave">
          La vieron {app.vieron} · Tocaron comprar {app.tocaron} · Pagaron {app.pagaron}. Cobra Google Play con el precio puesto en Play Console. Se enciende y se apaga con los mismos botones y no cuenta en la decisión de la web.
        </p>
      </section>
      <section className="tarjeta p-5 text-sm text-texto-suave">
        <h2 className="font-display text-xl text-texto">La regla de cada mercado, fijada antes de empezar</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5">
          <li>Se decide cuando {r.personas} personas de ese mercado hayan visto la oferta, o el 15 de marzo de 2027.</li>
          <li>{r.sirve} compras o más: se queda. Ninguna: se apaga.</li>
          <li>Un resultado intermedio sigue hasta {r.personasExtra} personas y se queda con {r.sirveExtra} compras o más.</li>
          <li>Si {r.pagosSinCerrar} personas abren el pago y ninguna termina, se pausa: el freno es el pago y no el precio.</li>
        </ul>
        <p className="mt-3">En la web no se ofrece a quien ya compró, donde PayPal no opera (Irak, Siria, Líbano, Turquía…) ni donde el paquete Inicial ya cuesta casi lo mismo (Egipto, Argelia, India…).</p>
      </section>
    </div>
  );
}
