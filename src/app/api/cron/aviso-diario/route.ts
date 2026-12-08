import { cronAutorizado } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getMensajeDeHoy } from "@/lib/diario";
import { circuloActivo, type Perfil } from "@/lib/dal";
import { enviarPush, pushConfigurado, type CargaPush } from "@/lib/push";
import { HORA_AVISO, avisoCartaDelDia, avisoCielo, idiomaDe, rachaHastaAyer, relojLocal, zonaDe } from "@/lib/aviso-diario";

export const maxDuration = 300;

/** Si una hora del cron falla, el aviso todavía sale en las 3 horas siguientes (nunca dos veces el mismo día). */
const VENTANA_HORAS = 3;

/**
 * Aviso de la mañana (vercel.json, cada hora): a quien activó los avisos, a las 8 en su hora local (zona de su lugar de
 * nacimiento, o de su país, o la de su idioma). El Círculo recibe su «Tu cielo hoy»; los demás, la carta del día gratis
 * y su racha de días seguidos. Cada suscripción guarda el día local en que ya recibió el aviso.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (!pushConfigurado()) return Response.json({ omitido: "sin_claves" });

  const admin = getSupabaseAdmin();
  const { data: suscripciones, error } = await admin.from("suscripciones_push").select("id, usuario_id, endpoint, p256dh, auth, ultimo_aviso");
  if (error) return Response.json({ error: "suscripciones", detalle: error.message }, { status: 500 });
  if (!suscripciones?.length) return Response.json({ suscripciones: 0, enviados: 0 });

  const ids = [...new Set(suscripciones.map((s) => s.usuario_id))];
  const { data: filas } = await admin.from("perfiles").select("*").in("id", ids);
  const perfiles = new Map(((filas ?? []) as Perfil[]).map((p) => [p.id, p]));

  // A quién le toca ahora: entre las 8 y las 10:59 de su hora local, y sin aviso hoy.
  const ahora = new Date();
  const toca = suscripciones.flatMap((s) => {
    const perfil = perfiles.get(s.usuario_id);
    if (!perfil) return [];
    const zona = zonaDe(perfil);
    const { fecha, hora } = relojLocal(zona, ahora);
    if (hora < HORA_AVISO || hora >= HORA_AVISO + VENTANA_HORAS || s.ultimo_aviso === fecha) return [];
    return [{ s, perfil, zona, fecha }];
  });
  if (!toca.length) return Response.json({ suscripciones: suscripciones.length, enviados: 0 });

  // Racha: días con lectura o carta del día en los últimos 60 días, en la zona de cada persona.
  const usuarios = [...new Set(toca.map((x) => x.perfil.id))];
  const desde = new Date(ahora.getTime() - 60 * 86_400_000).toISOString();
  const [{ data: lecturas }, { data: cartas }] = await Promise.all([
    admin.from("lecturas").select("usuario_id, creado_en").in("usuario_id", usuarios).gte("creado_en", desde),
    admin.from("cartas_dia").select("usuario_id, fecha").in("usuario_id", usuarios).gte("fecha", desde.slice(0, 10)),
  ]);
  const zonaPorUsuario = new Map(toca.map((x) => [x.perfil.id, x.zona]));
  const dias = new Map<string, Set<string>>();
  const anotar = (u: string, d: string) => (dias.get(u) ?? dias.set(u, new Set()).get(u)!).add(d);
  for (const l of lecturas ?? []) anotar(l.usuario_id, relojLocal(zonaPorUsuario.get(l.usuario_id) ?? "UTC", new Date(l.creado_en)).fecha);
  for (const c of cartas ?? []) anotar(c.usuario_id, c.fecha);

  // Un aviso por persona (se calcula una vez y va a todos sus dispositivos).
  const cargas = new Map<string, CargaPush>();
  let enviados = 0;
  let caducadas = 0;
  let fallidos = 0;
  const borrar: number[] = [];
  const marcar = new Map<string, number[]>();
  for (const { s, perfil, fecha } of toca) {
    let carga = cargas.get(perfil.id);
    if (!carga) {
      if (circuloActivo(perfil)) {
        const m = await getMensajeDeHoy(perfil, idiomaDe(perfil), admin).catch(() => null);
        carga = avisoCielo(perfil, m?.contenido ?? undefined) ?? undefined;
      }
      carga ??= avisoCartaDelDia(idiomaDe(perfil), rachaHastaAyer(dias.get(perfil.id) ?? new Set(), fecha));
      cargas.set(perfil.id, carga);
    }
    const r = await enviarPush(s, carga);
    if (r === "enviada") {
      enviados++;
      (marcar.get(fecha) ?? marcar.set(fecha, []).get(fecha)!).push(s.id);
    } else if (r === "caducada") {
      caducadas++;
      borrar.push(s.id);
    } else fallidos++;
  }
  await Promise.all([
    ...[...marcar].map(([fecha, idsS]) => admin.from("suscripciones_push").update({ ultimo_aviso: fecha }).in("id", idsS)),
    borrar.length ? admin.from("suscripciones_push").delete().in("id", borrar) : Promise.resolve(),
  ]);
  return Response.json({ suscripciones: suscripciones.length, tocaban: toca.length, enviados, caducadas, fallidos });
}
