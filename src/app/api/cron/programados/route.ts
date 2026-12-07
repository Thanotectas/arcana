import { cronAutorizado } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { publicarVencidos } from "@/lib/redes/programados";

// Los reels de Instagram tardan hasta 3 minutos en procesarse antes de publicarse.
export const maxDuration = 300;

/** Cada 10 minutos (vercel.json): publica los videos programados que ya vencieron (/admin/programados). */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (process.env.REDES_PROGRAMADOS === "0") return Response.json({ omitida: "apagada" });
  const r = await publicarVencidos(getSupabaseAdmin());
  if (r.publicadas.length) console.info("[programados]", r.publicadas.join(" | "));
  return Response.json(r, { status: r.publicadas.some((x) => x.includes(": error")) ? 502 : 200 });
}
