import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { AJUSTE_VENTA_CHAT, bloqueOferta, decidirVenta, RE_MARCA_OFERTA, REGLA_VENTA, type DecisionVenta, type Mercado, type Tema } from "@/lib/redes/venta-chat";
import { nombrePais, precioChat, sueltaPara } from "@/lib/redes/precio-chat";
import { proveedorInternacional } from "@/lib/pagos/internacional";
import { playConfigurado } from "@/lib/pagos/play";
import { BotonEnviar } from "@/components/BotonEnviar";

/** Un país de cada caso: sin decirlo, con precio exacto y donde no se puede pagar en la página. */
const EJEMPLOS: Record<Mercado, (string | null)[]> = { ar: [null, "MA", "SA", "IQ", "SY"], es: [null, "CO", "MX", "CU"], tr: [null, "DE", "TR"] };

export const metadata: Metadata = { title: "Venta en el chat (prueba)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const valor = formData.get("encender") === "1" ? "1" : "0";
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_VENTA_CHAT, valor, actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/venta-chat");
}

const TEXTO_DECISION: Record<DecisionVenta, { titulo: string; texto: string; tono: string }> = {
  midiendo: { titulo: "Midiendo", texto: "Todavía no hay suficientes personas para decidir.", tono: "text-texto" },
  seguir: { titulo: "Seguir midiendo", texto: `Resultado intermedio: se espera hasta ${REGLA_VENTA.personasExtra} personas y se queda con ${REGLA_VENTA.sirveExtra} compras o más.`, tono: "text-oro-suave" },
  sirve: { titulo: "Funciona: dejarla", texto: "El chat vende. El siguiente paso es ver qué mercado y qué lectura traen las compras.", tono: "text-exito" },
  no_sirve: { titulo: "No funciona: apagarla", texto: "Ofrecer en el chat no trajo compras. Toca cambiar la oferta, no insistir.", tono: "text-peligro" },
  freno_pago: { titulo: "El freno es el pago: pausarla", texto: `${REGLA_VENTA.pagosSinCerrar} personas abrieron el pago y ninguna terminó.`, tono: "text-peligro" },
};

const MERCADOS: [Mercado, string, Tema][] = [
  ["ar", "Árabe", "nombre"],
  ["es", "Español", "huevo"],
  ["tr", "Turco", "cafe"],
];
const PASOS = [
  ["ofrecidas", "Recibieron la oferta"],
  ["clics", "Abrieron el enlace"],
  ["cuentas", "Crearon cuenta"],
  ["pago", "Abrieron el pago"],
  ["compraron", "Compraron"],
] as const;
type Paso = (typeof PASOS)[number][0];
type Conteo = Record<Paso, number>;
const vacio = (): Conteo => ({ ofrecidas: 0, clics: 0, cuentas: 0, pago: 0, compraron: 0 });

/** Personas por paso y mercado. Las compras se cuentan por la cuenta que se creó llegando desde el chat. */
async function calcular() {
  const admin = getSupabaseAdmin();
  const [ofertas, clics, cuentas] = await Promise.all([
    admin.from("interacciones_redes").select("red, remitente_id, detalle").eq("tipo", "mensaje").like("detalle", "%oferta:%").order("id", { ascending: false }).limit(5000),
    admin.from("clics_redes").select("origen").like("origen", "chat-%").limit(5000),
    admin.from("perfiles").select("id, origen_detalle").like("origen_detalle", "chat · %").limit(2000),
  ]);
  const error = ofertas.error ?? clics.error ?? cuentas.error;
  if (error) throw new Error(error.message);
  const ids = (cuentas.data ?? []).map((c) => c.id);
  const [pagos, ordenes] = ids.length
    ? await Promise.all([
        admin.from("eventos_compra").select("usuario_id").eq("evento", "abrio_pago").in("usuario_id", ids),
        admin.from("ordenes").select("usuario_id").eq("estado", "aprobada").eq("es_prueba", false).in("usuario_id", ids),
      ])
    : [{ data: [] }, { data: [] }];

  const por: Record<Mercado, Conteo> = { ar: vacio(), es: vacio(), tr: vacio() };
  const vistas = new Set<string>();
  for (const o of ofertas.data ?? []) {
    const m = RE_MARCA_OFERTA.exec(o.detalle ?? "")?.[1] as Mercado | undefined;
    const persona = `${o.red}:${o.remitente_id}`;
    if (!m || vistas.has(persona)) continue;
    vistas.add(persona);
    por[m].ofrecidas++;
  }
  const mercadoEn = (t: string | null) => /(?:^chat-|· )(es|ar|tr)-/.exec(t ?? "")?.[1] as Mercado | undefined;
  for (const c of clics.data ?? []) {
    const m = mercadoEn(c.origen);
    if (m) por[m].clics++;
  }
  const abrieron = new Set((pagos.data ?? []).map((p) => p.usuario_id));
  const compraron = new Set((ordenes.data ?? []).map((p) => p.usuario_id));
  for (const c of cuentas.data ?? []) {
    const m = mercadoEn(c.origen_detalle);
    if (!m) continue;
    por[m].cuentas++;
    if (abrieron.has(c.id)) por[m].pago++;
    if (compraron.has(c.id)) por[m].compraron++;
  }
  const total = vacio();
  for (const [p] of PASOS) total[p] = por.ar[p] + por.es[p] + por.tr[p];
  return { por, total };
}

/** Prueba «venta en el chat»: interruptor, embudo por mercado, los textos que se mandan y la regla fijada antes de empezar. */
export default async function PaginaVentaChat() {
  await requerirAdmin();
  const { data: ajustes } = await getSupabaseAdmin().from("ajustes").select("clave, valor").in("clave", [AJUSTE_VENTA_CHAT, "oferta_suelta"]);
  const valor = (clave: string) => (ajustes ?? []).find((a) => a.clave === clave)?.valor ?? "";
  const activa = valor(AJUSTE_VENTA_CHAT) === "1";
  const suelta = MERCADOS.some(([m]) => sueltaPara(valor("oferta_suelta"), m).suelta);
  const d = await calcular();
  const td = TEXTO_DECISION[decidirVenta({ ofrecidas: d.total.ofrecidas, abrieronPago: d.total.pago, compraron: d.total.compraron, hoy: fechaBogota() })];
  const r = REGLA_VENTA;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Venta en el chat (prueba)</h1>
        <p className="mt-2 text-texto-suave">
          A quien le escribe a Sibila por Instagram o Facebook, ella le hace una mini lectura y después le ofrece la completa con su precio y su enlace. Solo responde a quien escribió primero, y nunca ofrece nada en una conversación delicada.
        </p>
      </div>

      <form action={cambiar} className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5">
        <p>
          La oferta en el chat está <strong className={activa && suelta ? "text-exito" : "text-peligro"}>{activa ? (suelta ? "encendida" : "en espera") : "apagada"}</strong>.
          <span className="block text-sm text-texto-suave">
            {activa && !suelta ? "Falta encender la lectura suelta: sin ella, el precio que promete el mensaje no existe." : "Apagarla la quita al instante: Sibila vuelve a responder como antes."}
          </span>
        </p>
        <input type="hidden" name="encender" value={activa ? "0" : "1"} />
        <BotonEnviar className={`boton ${activa ? "boton-secundario" : "boton-primario"}`}>{activa ? "Apagar" : "Encender"}</BotonEnviar>
      </form>

      <section className="tarjeta p-5">
        <p className={`font-display text-2xl ${td.tono}`}>{td.titulo}</p>
        <p className="text-sm text-texto-suave">{td.texto}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-borde text-start text-texto-suave">
              <tr>
                <th className="py-2 pe-3 text-start font-normal">Mercado</th>
                {PASOS.map(([p, nombre]) => <th key={p} className="px-2 py-2 text-end font-normal">{nombre}</th>)}
              </tr>
            </thead>
            <tbody>
              {MERCADOS.map(([m, nombre]) => (
                <tr key={m} className="border-b border-borde/50">
                  <td className="py-2 pe-3">{nombre}</td>
                  {PASOS.map(([p]) => <td key={p} className="px-2 py-2 text-end tabular-nums">{d.por[m][p] || "·"}</td>)}
                </tr>
              ))}
              <tr>
                <td className="py-2 pe-3 font-semibold">Total</td>
                {PASOS.map(([p]) => <td key={p} className="px-2 py-2 text-end font-semibold tabular-nums">{d.total[p]}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-texto-suave">«Abrieron el enlace» cuenta toques; lo demás, personas. Las compras de quien ya tenía cuenta antes de esta prueba no se ven aquí.</p>
      </section>

      <section className="tarjeta space-y-4 p-5">
        <h2 className="font-display text-xl">Lo que recibe la persona después de su mini lectura</h2>
        {MERCADOS.map(([m, nombre, tema]) => (
          <div key={m}>
            <p className="text-sm text-texto-suave">{nombre} · {tema}</p>
            {EJEMPLOS[m].map((pais) => (
              <div key={pais ?? "?"} className="mt-2">
                <p className="text-xs text-texto-suave">{pais ? `Si dijo que está en ${nombrePais(pais, "es")}` : "Si no ha dicho su país"}</p>
                <p dir={m === "ar" ? "rtl" : "ltr"} className="mt-1 whitespace-pre-line rounded-xl border border-borde p-3 text-sm">{bloqueOferta(m, tema, "instagram", precioChat(pais, { ...sueltaPara(valor("oferta_suelta"), m), dolares: proveedorInternacional(null) !== null, play: playConfigurado() }))}</p>
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="tarjeta p-5 text-sm text-texto-suave">
        <h2 className="font-display text-xl text-texto">La regla, fijada antes de empezar</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5">
          <li>Se decide cuando {r.personas} personas hayan recibido la oferta, o el 28 de febrero de 2027.</li>
          <li>{r.sirve} compras o más: se queda. {r.noSirve} o ninguna: se apaga.</li>
          <li>Un resultado intermedio sigue hasta {r.personasExtra} personas y se queda con {r.sirveExtra} compras o más.</li>
          <li>Si {r.pagosSinCerrar} personas abren el pago y ninguna termina, se pausa: el freno es el pago.</li>
          <li>Si Sibila ofrece algo en una conversación delicada, se apaga ese mismo día y se revisa.</li>
        </ul>
      </section>
    </div>
  );
}
