import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { AJUSTE_BODA, CLAVES_BODA, encendidoBoda, type ClaveBoda, type EventoBoda, type PaginaBoda } from "@/lib/boda/estado";
import { IDIOMAS_BODA, type IdiomaBoda } from "@/lib/boda/textos";
import { BotonEnviar } from "@/components/BotonEnviar";
import { COSTOS } from "@/lib/creditos";

export const metadata: Metadata = { title: "Matrimonio en la India (prueba)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const clave = CLAVES_BODA.find((c) => c === formData.get("clave"));
  if (!clave) return;
  const encendidos = new Set<ClaveBoda>(await encendidoBoda());
  if (formData.get("encender") === "1") encendidos.add(clave);
  else encendidos.delete(clave);
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_BODA, valor: [...encendidos].join(","), actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/boda");
}

const NOMBRE_IDIOMA: Record<IdiomaBoda, string> = { hi: "Hindi", en: "Inglés", es: "Español" };
const PAGINAS: { id: PaginaBoda; titulo: string; texto: string; pasos: [EventoBoda, string][] }[] = [
  {
    id: "gunas",
    titulo: "Los 36 gunas sin cuenta",
    texto: "El puntaje de la pareja, gratis. No usa IA, así que no gasta por visitante. Apagado, la dirección lleva a la compatibilidad de siempre, que pide cuenta.",
    pasos: [["visita", "Abrieron la página"], ["resultado", "Vieron su puntaje"], ["compartido", "Lo compartieron"], ["siguiente", "Tocaron una lectura de pago"]],
  },
  {
    id: "boda",
    titulo: "¿Cuándo me caso?",
    texto: `Los meses favorables para una boda, a ${COSTOS.vivah_yog} créditos. Apagada, la dirección lleva al kundli.`,
    pasos: [["visita", "Abrieron la página"], ["siguiente", "Tocaron empezar"]],
  },
];

const hace30 = () => new Date(Date.now() - 30 * 86_400_000).toISOString();

/** Totales de 30 días. null: la tabla todavía no existe. */
async function contar(pagina: PaginaBoda, idioma: IdiomaBoda, pasos: [EventoBoda, string][]) {
  const r = await Promise.all(pasos.map(([evento]) => getSupabaseAdmin().from("boda_pasos").select("id", { count: "exact", head: true }).eq("pagina", pagina).eq("idioma", idioma).eq("evento", evento).gte("creado_en", hace30())));
  return r.some((x) => x.error) ? null : r.map((x) => x.count ?? 0);
}

async function Pagina({ p, encendidos }: { p: (typeof PAGINAS)[number]; encendidos: ClaveBoda[] }) {
  const [totales, ventas] = await Promise.all([
    Promise.all(IDIOMAS_BODA.map((i) => contar(p.id, i, p.pasos))),
    p.id === "boda" ? getSupabaseAdmin().from("lecturas").select("id", { count: "exact", head: true }).eq("tipo", "vivah_yog").gte("creado_en", hace30()) : null,
  ]);
  return (
    <section className="tarjeta space-y-4 p-5">
      <div>
        <h2 className="font-display text-3xl font-semibold">{p.titulo}</h2>
        <p className="text-sm text-texto-suave">{p.texto}</p>
      </div>
      <ul className="space-y-3">
        {IDIOMAS_BODA.map((i) => {
          const clave = `${p.id}_${i}` as const;
          const activo = encendidos.includes(clave);
          return (
            <li key={i} className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {NOMBRE_IDIOMA[i]}: <strong className={activo ? "text-exito" : "text-peligro"}>{activo ? "encendida" : "apagada"}</strong>
              </span>
              <form action={cambiar}>
                <input type="hidden" name="clave" value={clave} />
                <input type="hidden" name="encender" value={activo ? "0" : "1"} />
                <BotonEnviar className={`boton ${activo ? "boton-secundario" : "boton-primario"}`}>{activo ? "Apagar" : "Encender"}</BotonEnviar>
              </form>
            </li>
          );
        })}
      </ul>
      {totales.some((x) => x === null) ? (
        <p className="text-sm text-texto-suave">Todavía no hay datos: falta crear la tabla de esta prueba en la base.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="border-b border-borde text-left text-texto-suave">
            <tr>
              <th className="py-2 font-normal">En 30 días</th>
              {IDIOMAS_BODA.map((i) => <th key={i} className="py-2 text-right font-normal">{NOMBRE_IDIOMA[i]}</th>)}
            </tr>
          </thead>
          <tbody>
            {p.pasos.map(([evento, nombre], f) => (
              <tr key={evento} className="border-b border-borde/50">
                <td className="py-2">{nombre}</td>
                {totales.map((x, i) => <td key={i} className="py-2 text-right tabular-nums">{x?.[f] ?? 0}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {ventas && !ventas.error && <p className="text-sm text-texto-suave">Lecturas hechas en 30 días: {ventas.count ?? 0}.</p>}
    </section>
  );
}

/** Prueba de matrimonio para la India: interruptores por idioma y recorrido. */
export default async function PaginaAdminBoda() {
  await requerirAdmin();
  const encendidos = await encendidoBoda();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Matrimonio en la India (prueba)</h1>
      </div>
      {PAGINAS.map((p) => <Pagina key={p.id} p={p} encendidos={encendidos} />)}
    </div>
  );
}
