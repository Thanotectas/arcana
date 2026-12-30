import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatoCOP, formatoUSD, PAQUETE_SUELTA } from "@/lib/creditos";
import { AJUSTE_SUELTA, estadoSuelta } from "@/lib/pagos/suelta";
import { decidirSuelta, REGLA_SUELTA, type Decision } from "@/lib/pagos/suelta-reglas";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { BotonEnviar } from "@/components/BotonEnviar";

export const metadata: Metadata = { title: "Lectura suelta (prueba)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const valor = formData.get("encender") === "1" ? "1" : "0";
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
const vacio = (): Conteo => ({ vieron: new Set(), tocaron: new Set(), abrieron: new Set(), pagaron: new Set() });

/** Personas (no toques) por paso y por país. Con el tráfico de hoy caben de sobra en una consulta. */
async function calcular() {
  const admin = getSupabaseAdmin();
  const [{ data: eventos, error: e1 }, { data: ordenes, error: e2 }] = await Promise.all([
    admin.from("eventos_compra").select("evento, usuario_id, pais").eq("paquete", PAQUETE_SUELTA.id).not("usuario_id", "is", null).order("id", { ascending: false }).limit(1000),
    admin.from("ordenes").select("usuario_id, monto_centavos, moneda").eq("paquete", PAQUETE_SUELTA.id).eq("estado", "aprobada").eq("es_prueba", false),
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

/** Prueba «lectura suelta»: interruptor, embudo por personas y la decisión según la regla fijada antes de empezar. */
export default async function PaginaOfertaSuelta() {
  await requerirAdmin();
  const [{ activa }, d] = await Promise.all([estadoSuelta(), calcular()]);
  const n = (c: Conteo, p: Paso) => c[p].size;
  const decision = decidirSuelta({ vieron: n(d.total, "vieron"), abrieron: n(d.total, "abrieron"), pagaron: n(d.total, "pagaron"), hoy: fechaBogota() });
  const td = TEXTO_DECISION[decision];
  const r = REGLA_SUELTA;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Lectura suelta (prueba)</h1>
        <p className="mt-2 text-texto-suave">
          A quien se queda sin créditos y nunca ha comprado se le ofrece una sola lectura de hasta 5 créditos por {formatoUSD(PAQUETE_SUELTA.precioUSDCentavos)} ({formatoCOP(PAQUETE_SUELTA.precioCOP)} en Colombia), junto al paquete Inicial.
        </p>
      </div>

      <form action={cambiar} className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5">
        <p>
          La oferta está <strong className={activa ? "text-exito" : "text-peligro"}>{activa ? "encendida" : "apagada"}</strong>.
          <span className="block text-sm text-texto-suave">Apagarla la quita al instante. Quien ya pagó conserva sus créditos.</span>
        </p>
        <input type="hidden" name="encender" value={activa ? "0" : "1"} />
        <BotonEnviar className={`boton ${activa ? "boton-secundario" : "boton-primario"}`}>{activa ? "Apagar" : "Encender"}</BotonEnviar>
      </form>

      <section className="tarjeta p-5">
        <p className={`font-display text-2xl ${td.tono}`}>{td.titulo}</p>
        <p className="text-sm text-texto-suave">{td.texto}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PASOS.map(([p, nombre]) => (
            <div key={p}>
              <p className="font-display text-3xl font-semibold">{n(d.total, p)}</p>
              <p className="text-sm text-texto-suave">{nombre}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-texto-suave">
          Ventas: {[d.usd ? formatoUSD(d.usd) : "", d.cop ? formatoCOP(d.cop) : ""].filter(Boolean).join(" + ") || "ninguna"} · Compraron algo más después: {d.volvieron}
        </p>
      </section>

      {d.paises.length > 0 && (
        <section className="tarjeta overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-borde text-left text-texto-suave">
              <tr>
                <th className="px-3 py-2 font-normal">País</th>
                {PASOS.map(([p, nombre]) => <th key={p} className="px-2 py-2 text-right font-normal">{nombre}</th>)}
              </tr>
            </thead>
            <tbody>
              {d.paises.map(([pais, c]) => (
                <tr key={pais} className="border-b border-borde/50">
                  <td className="px-3 py-2">{pais}</td>
                  {PASOS.map(([p]) => <td key={p} className="px-2 py-2 text-right tabular-nums">{n(c, p) || "·"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="tarjeta p-5 text-sm text-texto-suave">
        <h2 className="font-display text-xl text-texto">La regla, fijada antes de empezar</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5">
          <li>Se decide cuando {r.personas} personas hayan visto la oferta, o el 15 de marzo de 2027.</li>
          <li>{r.sirve} compras o más: se queda. {r.noSirve} o ninguna: se apaga.</li>
          <li>Un resultado intermedio sigue hasta {r.personasExtra} personas y se queda con {r.sirveExtra} compras o más.</li>
          <li>Si {r.pagosSinCerrar} personas abren el pago y ninguna termina, se pausa: el freno es el pago y no el precio.</li>
        </ul>
        <p className="mt-3">No se ofrece en la app de Google Play, a quien ya compró, donde PayPal no opera (Irak, Siria, Líbano, Turquía…) ni donde el paquete Inicial ya cuesta casi lo mismo (Egipto, India…).</p>
      </section>
    </div>
  );
}
