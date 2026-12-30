import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { BotonEnviar } from "@/components/BotonEnviar";
import { requerirAdmin } from "@/lib/admin";
import { AJUSTE_MITADES, enPrueba, mercadosEncendidos } from "@/lib/mitades/interruptor";
import { decidirMitades, DIAS_MADURA, medir, REGLA_MITADES, type DecisionMitades, type FilaMedida, type Medida } from "@/lib/mitades/medir";
import { mercadoMitades, MERCADOS_MITADES, type MercadoMitades } from "@/lib/mitades/tipos";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Dos mitades", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NOMBRE: Record<MercadoMitades, string> = { es: "Español", ar: "Árabe", tr: "Turco", hi: "Hindi" };

async function cambiar(f: FormData) {
  "use server";
  await requerirAdmin();
  const mercado = mercadoMitades(f.get("mercado"));
  if (!mercado || enPrueba()) return;
  const encendidos = new Set(await mercadosEncendidos());
  if (f.get("encender") === "1") encendidos.add(mercado);
  else encendidos.delete(mercado);
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_MITADES, valor: [...encendidos].join(","), actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/mitades");
}

/** Las filas de un mercado, sin las cuentas de administración, de la más nueva a la más vieja. */
async function filasDe(idioma: MercadoMitades): Promise<FilaMedida[]> {
  if (enPrueba()) return [];
  const admin = getSupabaseAdmin();
  const filas = [];
  for (let desde = 0; desde < 10_000; desde += 1000) {
    const { data, error } = await admin.from("mitades").select("persona_a, persona_b, usuario_a, usuario_b, creado_en, compartido_en, abierto_en, completado_en, mensaje_en").eq("idioma", idioma).order("creado_en", { ascending: false }).range(desde, desde + 999);
    if (error) throw new Error(error.message);
    filas.push(...data);
    if (data.length < 1000) break;
  }
  const ids = [...new Set(filas.flatMap((f) => [f.usuario_a, f.usuario_b]).filter((x) => x !== null))];
  const perfiles = new Map<string, { creado: number; propio: boolean }>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await admin.from("perfiles").select("id, creado_en, ilimitado").in("id", ids.slice(i, i + 200));
    if (error) throw new Error(error.message);
    for (const p of data) perfiles.set(p.id, { creado: Date.parse(p.creado_en), propio: p.ilimitado });
  }
  const nueva = (usuario: string | null, entro: string | null) => Boolean(usuario && entro && (perfiles.get(usuario)?.creado ?? 0) > Date.parse(entro));
  return filas
    .filter((f) => !perfiles.get(f.usuario_a ?? "")?.propio)
    .map((f) => ({ ...f, cuentaNuevaA: nueva(f.usuario_a, f.creado_en), cuentaNuevaB: nueva(f.usuario_b, f.completado_en) }));
}

const DECISION: Record<DecisionMitades, { titulo: string; texto: string; tono: string }> = {
  midiendo: { titulo: "Midiendo", texto: `Se decide con ${REGLA_MITADES.personas} personas que lleven ${DIAS_MADURA} días o más.`, tono: "text-texto" },
  sirve: { titulo: "Funciona: llevarle más gente", texto: "Cada 100 personas traen 30 o más. Vale la pena ponerla en los videos y en la portada.", tono: "text-exito" },
  ajustar: { titulo: "Ajustar el paso más flojo", texto: "Trae gente, pero poca. Mira abajo en qué paso se pierden más y cambia solo ese.", tono: "text-oro-suave" },
  no_sirve: { titulo: "No funciona: apagarla", texto: "Cada 100 personas traen menos de 10.", tono: "text-peligro" },
};

const PASOS: [keyof Medida, string][] = [
  ["creados", "Abrieron su mitad"],
  ["compartidos", "Mandaron el enlace"],
  ["abiertos", "La otra persona lo abrió"],
  ["completados", "Se completó"],
  ["siguieron", "Invitados que invitaron"],
  ["cuentas", "Cuentas nuevas"],
  ["mensajes", "Mensajes de Sibila"],
];

/** «Dos mitades»: interruptor por mercado, recorrido y a cuántas personas trae cada persona. */
export default async function PaginaAdminMitades() {
  await requerirAdmin();
  const encendidos = await mercadosEncendidos();
  // eslint-disable-next-line react-hooks/purity -- página dinámica del servidor: la hora es la de cada visita
  const ahora = Date.now();
  const medidas = await Promise.all(MERCADOS_MITADES.map(async (m) => [m, medir(await filasDe(m), ahora)] as const));
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Dos mitades</h1>
        <p className="mt-2 text-texto-suave">La lectura que se abre cuando entra la otra persona. Apagarla la quita al instante en ese mercado; lo que ya se abrió no se borra. Apagada, tú la sigues viendo en /mitades con esta cuenta, y quien reciba tu enlace también.</p>
        {enPrueba() && <p className="mt-2 text-sm text-oro-suave">Vista previa: siempre encendida y sin medir.</p>}
      </div>
      {medidas.map(([m, d]) => {
        const activo = encendidos.includes(m);
        const td = DECISION[decidirMitades(d)];
        return (
          <section key={m} className="tarjeta space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold">{NOMBRE[m]} · <span className={activo ? "text-exito" : "text-peligro"}>{activo ? "encendida" : "apagada"}</span></h2>
              <form action={cambiar}>
                <input type="hidden" name="mercado" value={m} />
                <input type="hidden" name="encender" value={activo ? "0" : "1"} />
                <BotonEnviar className={`boton ${activo ? "boton-secundario" : "boton-primario"}`}>{activo ? "Apagar" : "Encender"}</BotonEnviar>
              </form>
            </div>
            <div>
              <p className="font-display text-4xl font-semibold">{d.k === null ? "—" : Math.round(d.k * 100)}</p>
              <p className="text-sm text-texto-suave">personas nuevas por cada 100, en sus primeros {DIAS_MADURA} días ({d.traidas} de {d.personas})</p>
              <p className={`mt-3 font-display text-2xl ${td.tono}`}>{td.titulo}</p>
              <p className="text-sm text-texto-suave">{td.texto}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PASOS.map(([p, nombre]) => (
                <div key={p}>
                  <p className="font-display text-3xl font-semibold">{d[p]}</p>
                  <p className="text-sm text-texto-suave">{nombre}</p>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
