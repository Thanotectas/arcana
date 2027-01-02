import { cronAutorizado, ejecutarRutas, respuestaOrquestador } from "@/lib/cron";

export const maxDuration = 300;

/**
 * Orquestador del mediodía (vercel.json, 17:00 UTC = 12:00 Bogotá): reintenta
 * la carta del día si falló por la mañana, publica lo aprobado del agente de
 * redes, actualiza las cifras de las publicaciones de los últimos 14 días y
 * sube a YouTube el Short de la carta del día (el reel ya existe de la mañana)
 * y, si por la mañana no estaba aprobada, el de la publicación del agente. También
 * recuerda a quien juega El Camino del Loco que no pierda su racha. Último reintento de la carta del día en turco,
 * árabe e hindi (lo ya publicado se omite).
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  return respuestaOrquestador(await ejecutarRutas(request, ["/api/cron/instagram", "/api/cron/metricas", "/api/cron/youtube", "/api/cron/juego", "/api/cron/recuperar", "/api/cron/suerte-segunda", "/api/cron/youtube-comentarios", "/api/cron/carta-idiomas"]));
}
