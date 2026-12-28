import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { cuentaInstagram, publicarReel } from "./instagram";
import { publicarVideoFacebook, paginaIdiomaConfigurada } from "./facebook";
import { privacidadYoutube, subirDesdePanel, youtubeConectado } from "./youtube";
import { BUCKET } from "./reel";
import { esClaveTablero, publicarPin } from "./pinterest";

/**
 * Videos hechos aparte (series, reels, «2027 por signo»…) programados por red e idioma (tabla videos_programados).
 * Cada fila es un destino con su texto y su hora. El MP4 se sube una vez en /admin/programados y queda en todas las
 * filas que esperan ese nombre de archivo. El cron /api/cron/programados (cada 10 minutos) publica lo que ya venció.
 * - Instagram: la cuenta de ese idioma (español @miarcana.es, árabe @miarcana.oficial, hindi @miarcana.india,
 *   turco @miarcana.turkey, inglés @miarcana.english).
 * - Facebook: la página de ese idioma («Mi Arcana», «Mi Arcana - سيبيلا», «Mi Arcana India»).
 * - YouTube: el canal de la marca, como Short (con su título; queda también en publicaciones_youtube).
 * - Pinterest: la cuenta de ese idioma, como pin (imagen o video) con su título, su enlace al sitio y su tablero.
 */
export type VideoProgramado = Database["public"]["Tables"]["videos_programados"]["Row"];
type Admin = SupabaseClient<Database>;

/** Deja el video en todas las filas que esperan ese archivo (o lo reemplaza en las que aún no salen). */
export async function adjuntarVideo(admin: Admin, archivo: string, url: string) {
  const { data, error } = await admin
    .from("videos_programados")
    .update({ video: url, estado: "lista", detalle: null, actualizado_en: new Date().toISOString() })
    .eq("archivo", archivo)
    .in("estado", ["esperando_video", "lista", "error"])
    .select("id");
  if (error) throw new Error(`adjuntar video: ${error.message}`);
  return data?.length ?? 0;
}

/**
 * Un video servido desde el propio sitio (miarcana.com/videos/…, en public/) se copia una vez al bucket de redes:
 * YouTube y TikTok solo suben videos del almacenamiento de Arcana. Deja la nueva URL en todas las filas que lo usan.
 */
async function alBucket(admin: Admin, f: VideoProgramado): Promise<string> {
  const video = f.video ?? "";
  if (!/^https:\/\/(www\.)?miarcana\.com\/videos\/[\w./-]+\.mp4$/i.test(video) || video.includes("..")) return video;
  const res = await fetch(video, { cache: "no-store" });
  if (!res.ok) throw new Error(`No se pudo leer el video del sitio (${res.status}).`);
  const archivo = Buffer.from(await res.arrayBuffer());
  const nombre = (video.split("/").pop() ?? "video.mp4").replace(/[^\w.-]/g, "-");
  const ruta = `programados/${Date.now()}-${nombre}`;
  const { error } = await admin.storage.from(BUCKET).upload(ruta, archivo, { contentType: "video/mp4", upsert: true, cacheControl: "86400" });
  if (error) throw new Error(`No se pudo copiar el video al almacenamiento: ${error.message}`);
  const url = admin.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
  await admin.from("videos_programados").update({ video: url }).eq("video", video).in("estado", ["lista", "publicando", "error"]);
  return url;
}

async function publicarUno(admin: Admin, f: VideoProgramado): Promise<string> {
  const { data: tomada } = await admin
    .from("videos_programados")
    .update({ estado: "publicando", actualizado_en: new Date().toISOString() })
    .eq("id", f.id)
    .eq("estado", "lista")
    .select("id")
    .maybeSingle();
  if (!tomada || !f.video) return `${f.id}: omitida`;
  try {
    let referencia: string;
    if (f.red === "instagram") {
      if (f.idioma !== "es" && f.idioma !== "ar" && f.idioma !== "hi" && f.idioma !== "tr" && f.idioma !== "en") throw new Error(`no hay cuenta de Instagram para ${f.idioma}`);
      // El mensaje real de Meta queda en el detalle (antes se perdía y solo se veía «no hay cuenta»).
      const cuenta = await cuentaInstagram(f.idioma).catch((e: unknown) => {
        throw new Error(`Instagram (cuenta ${f.idioma}): ${e instanceof Error ? e.message : String(e)}`);
      });
      if (!cuenta) throw new Error(`no hay cuenta de Instagram para ${f.idioma} (Meta no la informó)`);
      referencia = await publicarReel(f.video, f.texto, f.idioma);
    } else if (f.red === "youtube") {
      if (!(await youtubeConectado(admin))) throw new Error("YouTube no está conectado");
      const titulo = (f.titulo ?? f.texto.split("\n")[0]).trim();
      referencia = await subirDesdePanel(admin, await alBucket(admin, f), { titulo, descripcion: f.texto, privacidad: privacidadYoutube(), idioma: f.idioma });
    } else if (f.red === "pinterest") {
      const tablero = esClaveTablero(f.tablero) ? f.tablero : "rituales";
      referencia = await publicarPin(admin, f.idioma, { titulo: (f.titulo ?? f.texto.split("\n")[0]).trim(), descripcion: f.texto, enlace: f.enlace, tablero, medio: f.video });
    } else {
      if (f.idioma !== "es" && !paginaIdiomaConfigurada(f.idioma)) throw new Error(`no hay página de Facebook para ${f.idioma}`);
      referencia = await publicarVideoFacebook(f.video, f.texto, f.idioma === "es" ? undefined : (f.idioma as "ar" | "hi" | "tr" | "en"));
    }
    await admin.from("videos_programados").update({ estado: "publicada", referencia, detalle: null, actualizado_en: new Date().toISOString() }).eq("id", f.id);
    return `${f.id} ${f.red} ${f.idioma}: publicada`;
  } catch (e) {
    const mensaje = (e instanceof Error ? e.message : String(e)).slice(0, 450);
    // Un fallo pasajero de Meta o de la red no se marca como error al primer intento: vuelve a la cola y el cron lo
    // reintenta en la siguiente vuelta (cada 10 minutos), hasta MAX_REINTENTOS veces.
    const previos = Number(/^reintento (\d+)/.exec(f.detalle ?? "")?.[1] ?? 0);
    if (esPasajero(mensaje) && previos < MAX_REINTENTOS) {
      const detalle = `reintento ${previos + 1}/${MAX_REINTENTOS}: ${mensaje}`;
      await admin.from("videos_programados").update({ estado: "lista", detalle, actualizado_en: new Date().toISOString() }).eq("id", f.id);
      return `${f.id} ${f.red} ${f.idioma}: ${detalle}`;
    }
    const detalle = previos ? `tras ${previos} reintentos: ${mensaje}` : mensaje;
    await admin.from("videos_programados").update({ estado: "error", detalle, actualizado_en: new Date().toISOString() }).eq("id", f.id);
    return `${f.id} ${f.red} ${f.idioma}: error ${detalle}`;
  }
}

const MAX_REINTENTOS = 3;

/** Fallos que suelen arreglarse solos: Meta no informó la cuenta, límites de uso, errores temporales o de red. */
function esPasajero(mensaje: string) {
  return /no hay cuenta de Instagram para (es|ar|hi) \(Meta|Instagram \(cuenta|temporar|try again|timeout|timed out|ECONN|ETIMEDOUT|fetch failed|socket|Pinterest.*\(temporal\)|código (1|2|4|17|32|341|368|613|80001)\)|\b5\d\d\b/i.test(mensaje);
}

/**
 * Publica lo que ya venció (hasta `maximo` a la vez, en paralelo: un reel de Instagram tarda hasta 3 minutos en
 * procesarse). Lo que quedó colgado en «publicando» más de 20 minutos vuelve a «lista». Un fallo pasajero se reintenta
 * solo hasta 3 veces; los demás errores se reintentan desde el panel.
 */
export async function publicarVencidos(admin: Admin, maximo = 6) {
  const colgado = new Date(Date.now() - 20 * 60_000).toISOString();
  await admin.from("videos_programados").update({ estado: "lista" }).eq("estado", "publicando").lt("actualizado_en", colgado);
  const { data } = await admin
    .from("videos_programados")
    .select("*")
    .eq("estado", "lista")
    .lte("publicar_en", new Date().toISOString())
    .order("publicar_en")
    .limit(maximo);
  const resultados = await Promise.all((data ?? []).map((f) => publicarUno(admin, f)));
  const { count: esperando } = await admin
    .from("videos_programados")
    .select("id", { count: "exact", head: true })
    .eq("estado", "esperando_video")
    .lte("publicar_en", new Date(Date.now() + 24 * 3_600_000).toISOString());
  const limpieza = await limpiarAlmacenamiento(admin).catch((e) => ({ error: (e as Error).message }));
  return { publicadas: resultados, sinVideoProximas24h: esperando ?? 0, limpieza };
}

/**
 * Libera espacio en el bucket «redes» (el plan gratuito de Supabase da 1 GB):
 * - borra los videos de /admin/programados cuando todas sus filas ya están
 *   publicadas desde hace más de una hora (las redes ya los descargaron);
 * - borra los reels automáticos de más de 7 días (se regeneran si hacen falta).
 */
async function limpiarAlmacenamiento(admin: Admin) {
  const BUCKET_REDES = "redes";
  const hace1h = Date.now() - 3_600_000;
  const hace7d = Date.now() - 7 * 86_400_000;
  const borrar: string[] = [];

  const { data: archivos } = await admin.storage.from(BUCKET_REDES).list("programados", { limit: 1000 });
  if (archivos?.length) {
    const { data: filas } = await admin.from("videos_programados").select("video, estado, actualizado_en").not("video", "is", null);
    const porArchivo = new Map<string, { estado: string; actualizado_en: string }[]>();
    for (const f of filas ?? []) {
      const nombre = (f.video as string).split("/redes/programados/")[1];
      if (!nombre) continue;
      porArchivo.set(nombre, [...(porArchivo.get(nombre) ?? []), f]);
    }
    for (const a of archivos) {
      const usos = porArchivo.get(a.name);
      if (usos?.length && usos.every((u) => u.estado === "publicada" && new Date(u.actualizado_en).getTime() < hace1h)) borrar.push(`programados/${a.name}`);
    }
  }

  const { data: reels } = await admin.storage.from(BUCKET_REDES).list("reels", { limit: 1000 });
  for (const r of reels ?? []) {
    if (r.created_at && new Date(r.created_at).getTime() < hace7d) borrar.push(`reels/${r.name}`);
  }

  const lote = borrar.slice(0, 100);
  if (!lote.length) return { borrados: 0 };
  const { error } = await admin.storage.from(BUCKET_REDES).remove(lote);
  if (error) throw new Error(`limpiar almacenamiento: ${error.message}`);
  return { borrados: lote.length, pendientes: borrar.length - lote.length };
}
