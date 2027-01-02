import { revalidatePath } from "next/cache";
import { BotonEnviar } from "@/components/BotonEnviar";
import { requerirAdmin } from "@/lib/admin";
import type { Lectura } from "@/lib/dal";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { PAQUETE_SUERTE } from "@/lib/suerte/oferta";
import { AJUSTE_SEGUNDA, AJUSTE_SEGUNDA_CORREO } from "@/lib/suerte/segunda";
import { cuando, figuraDe, segundaCorreoEncendido, segundaEncendida } from "@/lib/suerte/segunda-servidor";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const clave = formData.get("clave") === AJUSTE_SEGUNDA_CORREO ? AJUSTE_SEGUNDA_CORREO : AJUSTE_SEGUNDA;
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave, valor: formData.get("encender") === "1" ? "1" : "0", actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/suerte");
}

/** Personas (no vasos) en cada paso, sin las cuentas ilimitadas. null si la tabla todavía no existe. */
async function calcular() {
  const admin = getSupabaseAdmin();
  const [lecturas, filas, ordenes, ilimitadas] = await Promise.all([
    admin.from("lecturas").select("id, usuario_id, tipo, estado, entrada, resultado, interpretacion, creado_en").eq("tipo", "huevo").not("entrada->>suerte", "is", null).order("creado_en", { ascending: false }).limit(2000),
    admin.from("suerte_segunda").select("*").limit(2000),
    admin.from("ordenes").select("usuario_id, actualizado_en").eq("paquete", PAQUETE_SUERTE).eq("estado", "aprobada").eq("es_prueba", false).limit(1000),
    admin.from("perfiles").select("id").eq("ilimitado", true),
  ]);
  if ([lecturas, filas, ordenes, ilimitadas].some((r) => r.error)) return null;
  const propias = new Set((ilimitadas.data ?? []).map((p) => p.id));
  const vasos = ((lecturas.data ?? []) as unknown as Lectura[]).filter((l) => !propias.has(l.usuario_id) && figuraDe(l));
  const mias = (filas.data ?? []).filter((f) => !propias.has(f.usuario_id));
  const personas = (xs: { usuario_id: string }[]) => new Set(xs.map((x) => x.usuario_id)).size;
  // El primer vaso de cada persona que ya se puede abrir: solo sobre ellas se calcula cuántas vuelven.
  const conFecha = personas(vasos.filter((l) => cuando(l.creado_en, "America/Bogota").abierta));
  const volvieron = mias.filter((f) => f.abierta_en);
  const primera = new Map<string, string>();
  for (const f of volvieron) if (!primera.has(f.usuario_id) || f.abierta_en! < primera.get(f.usuario_id)!) primera.set(f.usuario_id, f.abierta_en!);
  const via = (v: string) => personas(volvieron.filter((f) => f.via === v));
  return {
    conFecha,
    vueltas: personas(volvieron),
    vias: [["correo", via("correo")], ["calendario", via("calendario")], ["por su cuenta", via("pagina")]] as [string, number][],
    pasos: [
      ["Personas con un vaso leído", personas(vasos)],
      ["Dejaron un tema guardado", personas(mias.filter((f) => f.tema))],
      ["Su segunda parte ya se abrió", conFecha],
      ["Recibieron el correo", personas(mias.filter((f) => f.avisada_en))],
      ["Volvieron a verla", personas(volvieron)],
      ["Contestaron la pregunta", personas(mias.filter((f) => f.respuesta))],
      ["Compraron la completa después de volver", personas((ordenes.data ?? []).filter((o) => primera.has(o.usuario_id) && o.actualizado_en > primera.get(o.usuario_id)!))],
    ] as [string, number][],
  };
}

function Interruptor({ clave, encendido, nombre, nota }: { clave: string; encendido: boolean; nombre: string; nota: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="font-semibold">{nombre}: <span className={encendido ? "text-exito" : "text-peligro"}>{encendido ? "encendida" : "apagada"}</span></h3>
        <p className="text-sm text-texto-suave">{nota}</p>
      </div>
      <form action={cambiar}>
        <input type="hidden" name="clave" value={clave} />
        <input type="hidden" name="encender" value={encendido ? "0" : "1"} />
        <BotonEnviar className={`boton ${encendido ? "boton-secundario" : "boton-primario"}`}>{encendido ? "Apagar" : "Encender"}</BotonEnviar>
      </form>
    </div>
  );
}

/** La segunda parte del 15 de enero: interruptores y cuántas personas vuelven. */
export async function AdminSegunda() {
  const [encendida, correo, d] = await Promise.all([segundaEncendida(), segundaCorreoEncendido(), calcular()]);
  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl font-semibold">Segunda parte, 15 de enero</h2>
      <div className="tarjeta space-y-5 p-5">
        <Interruptor clave={AJUSTE_SEGUNDA} encendido={encendida} nombre="La invitación y la página" nota="Apagada, solo la ve tu cuenta." />
        <Interruptor clave={AJUSTE_SEGUNDA_CORREO} encendido={correo} nombre="La salida del correo" nota="Sale a las 7 a. m. de Bogotá del día en que se abre cada una. Necesita la página encendida." />
      </div>
      {!d ? (
        <p className="tarjeta p-5 text-sm">Falta aplicar la migración 0124 en la base de datos.</p>
      ) : (
        <div className="tarjeta space-y-3 p-5">
          <p className="font-display text-2xl">{d.conFecha ? `Vuelve el ${Math.round((d.vueltas / d.conFecha) * 100)} % (${d.vueltas} de ${d.conFecha})` : "Todavía nadie puede volver: la primera se abre el 15 de enero"}</p>
          <p className="text-sm text-texto-suave">Punto de partida, al 30 de diciembre en todo Arcana: 4 de 140 personas volvieron después de una semana (3 %).</p>
          <dl className="divide-y divide-borde/60">
            {d.pasos.map(([nombre, n]) => <div key={nombre} className="flex justify-between py-2"><dt>{nombre}</dt><dd className="tabular-nums font-semibold">{n}</dd></div>)}
          </dl>
          <p className="text-sm text-texto-suave">Por dónde volvieron: {d.vias.map(([v, n]) => `${v} ${n}`).join(", ")}.</p>
        </div>
      )}
    </section>
  );
}
