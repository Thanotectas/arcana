import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { AJUSTE_NOMBRE, LIMITE_NOMBRE, estadoNombreLibre } from "@/lib/abjad/libre";
import { MERCADOS_NOMBRE, mercadoNombre, type MercadoNombre } from "@/lib/abjad/libre-textos";
import { BotonEnviar } from "@/components/BotonEnviar";

export const metadata: Metadata = { title: "Nombre sin cuenta (prueba)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const pedido = formData.get("clave");
  const clave = pedido === "mensaje" ? pedido : mercadoNombre(pedido);
  if (!clave) return;
  const { mercados, mensaje } = await estadoNombreLibre();
  const encendidos = new Set<string>(mensaje ? [...mercados, "mensaje"] : mercados);
  if (formData.get("encender") === "1") encendidos.add(clave);
  else encendidos.delete(clave);
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_NOMBRE, valor: [...encendidos].join(","), actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/nombre");
}

const NOMBRE_MERCADO: Record<MercadoNombre, string> = { ar: "Árabe", es: "Español" };
const PASOS = [
  ["visita", "Abrieron la página"],
  ["resultado", "Vieron su número"],
  ["compartido", "Lo compartieron"],
  ["cuenta", "Crearon su cuenta"],
] as const;

/** Totales de los últimos 7 o 30 días. null: la tabla todavía no existe. */
async function contar(mercado: MercadoNombre, dias: number) {
  const admin = getSupabaseAdmin();
  const desde = new Date(new Date().getTime() - dias * 86_400_000).toISOString();
  const base = () => admin.from("nombre_libre").select("id", { count: "exact", head: true }).eq("idioma", mercado).gte("creado_en", desde);
  const [pasos, porCompartido, mensajes] = await Promise.all([
    Promise.all(PASOS.map(([evento]) => base().eq("evento", evento))),
    base().eq("evento", "visita").eq("origen", "compartido"),
    base().eq("evento", "mensaje"),
  ]);
  if ([...pasos, porCompartido, mensajes].some((r) => r.error)) return null;
  return { pasos: pasos.map((r) => r.count ?? 0), porCompartido: porCompartido.count ?? 0, mensajes: mensajes.count ?? 0 };
}

const parte = (n: number, de: number) => (de ? `${Math.round((n / de) * 100)} %` : "·");

async function Mercado({ mercado, activo }: { mercado: MercadoNombre; activo: boolean }) {
  const [semana, mes] = await Promise.all([contar(mercado, 7), contar(mercado, 30)]);
  return (
    <section className="tarjeta space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">{NOMBRE_MERCADO[mercado]}</h2>
          <p className={`text-sm ${activo ? "text-exito" : "text-peligro"}`}>{activo ? "Encendida" : "Apagada"}</p>
        </div>
        <Interruptor clave={mercado} activo={activo} />
      </div>
      {!semana || !mes ? (
        <p className="text-sm text-texto-suave">Todavía no hay datos: falta crear la tabla de esta prueba en la base.</p>
      ) : (
        <>
          <table className="w-full text-sm">
            <thead className="border-b border-borde text-left text-texto-suave">
              <tr><th className="py-2 font-normal">Paso</th><th className="py-2 text-right font-normal">7 días</th><th className="py-2 text-right font-normal">30 días</th><th className="py-2 text-right font-normal">De quienes abrieron</th></tr>
            </thead>
            <tbody>
              {PASOS.map(([evento, nombre], i) => (
                <tr key={evento} className="border-b border-borde/50">
                  <td className="py-2">{nombre}</td>
                  <td className="py-2 text-right tabular-nums">{semana.pasos[i]}</td>
                  <td className="py-2 text-right tabular-nums">{mes.pasos[i]}</td>
                  <td className="py-2 text-right tabular-nums">{parte(mes.pasos[i], mes.pasos[0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-texto-suave">En 30 días, {mes.porCompartido} llegaron por algo que otra persona compartió. Mensajes de Sibila escritos: {mes.mensajes}.</p>
        </>
      )}
    </section>
  );
}

function Interruptor({ clave, activo }: { clave: string; activo: boolean }) {
  return (
    <form action={cambiar}>
      <input type="hidden" name="clave" value={clave} />
      <input type="hidden" name="encender" value={activo ? "0" : "1"} />
      <BotonEnviar className={`boton ${activo ? "boton-secundario" : "boton-primario"}`}>{activo ? "Apagar" : "Encender"}</BotonEnviar>
    </form>
  );
}

/** Prueba «nombre sin cuenta»: interruptor y recorrido por mercado. */
export default async function PaginaNombreLibre() {
  await requerirAdmin();
  const { mercados, mensaje } = await estadoNombreLibre();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Nombre sin cuenta (prueba)</h1>
        <p className="mt-2 text-texto-suave">
          Quien llega a /abjad sin haber entrado ve el número de su nombre y puede compartirlo. La cuenta se ofrece al final, para guardarlo y leerlo entero. Apagada, la página pide la cuenta como antes.
        </p>
      </div>
      {MERCADOS_NOMBRE.map((m) => <Mercado key={m} mercado={m} activo={mercados.includes(m)} />)}
      <section className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-md">
          <h2 className="font-display text-xl">Mensaje de Sibila</h2>
          <p className="text-sm text-texto-suave">
            Es lo único que gasta: como mucho {LIMITE_NOMBRE.porVisitanteDia} por visitante y {LIMITE_NOMBRE.totalDia} en total cada día. Sin él, o al llegar al tope, la persona ve su resultado con los textos fijos, que no cuestan nada ·{" "}
            <strong className={mensaje ? "text-exito" : "text-peligro"}>{mensaje ? "encendido" : "apagado"}</strong>
          </p>
        </div>
        <Interruptor clave="mensaje" activo={mensaje} />
      </section>
    </div>
  );
}
