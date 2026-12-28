import { cronAutorizado, ejecutarRutas, respuestaOrquestador } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { idiomasActivos, programarDia } from "@/lib/redes/sibila-diario-cron";
import type { IdiomaDiario } from "@/lib/redes/sibila-diario";

// Dos videos por idioma (cada uno ~30-60 s de ffmpeg): una llamada por idioma, cada una con sus 300 s.
export const maxDuration = 300;

/**
 * Videos diarios de Sibila («Tu signo hoy» y «Elige una carta con Sibila»), vercel.json a las 08:00 UTC (03:00 en
 * Bogotá). Sin ?idioma= reparte una llamada por idioma activo. Solo arma y programa: los publica /api/cron/programados
 * a la hora de cada idioma. Apagado mientras SIBILA_DIARIO no esté en «1» o en una lista de idiomas («es,ar»).
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  const activos = idiomasActivos();
  if (!activos.length) return Response.json({ omitida: "apagada" });
  const pedido = new URL(request.url).searchParams.get("idioma");
  if (!pedido) return respuestaOrquestador(await ejecutarRutas(request, activos.map((i) => `/api/cron/sibila-diario?idioma=${i}`)));
  if (!activos.includes(pedido as IdiomaDiario)) return Response.json({ omitida: `idioma_no_activo:${pedido}` });
  const fecha = fechaBogota();
  try {
    const resultado = await programarDia(getSupabaseAdmin(), fecha, pedido as IdiomaDiario);
    return Response.json({ fecha, idioma: pedido, resultado });
  } catch (e) {
    return Response.json({ fecha, idioma: pedido, error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
