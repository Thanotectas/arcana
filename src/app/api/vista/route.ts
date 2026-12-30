import type { NextRequest } from "next/server";
import { esBot } from "@/lib/embudo/visitas";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { rutaVista } from "@/lib/tablero/ruta";

/** Suma una página abierta al contador del tablero (ContarPagina). Solo guarda la ruta y el tramo de 10 minutos. */
export async function POST(request: NextRequest) {
  const listo = () => new Response(null, { status: 204 });
  const sitio = request.headers.get("sec-fetch-site");
  // Solo en producción: abrir una vista previa no debe sumar en la base real.
  if (process.env.VERCEL_ENV !== "production" || (sitio && sitio !== "same-origin") || esBot(request.headers.get("user-agent"))) return listo();
  const cuerpo = await request.json().catch(() => null);
  const ruta = rutaVista(cuerpo && typeof cuerpo === "object" ? (cuerpo as { ruta?: unknown }).ruta : null);
  if (!ruta) return listo();
  // Sin la migración 0120 la función no existe: no es grave, solo no se cuenta.
  const { error } = await getSupabaseAdmin().rpc("sumar_vista", { p_ruta: ruta });
  if (error && error.code !== "PGRST202") console.error("[vista]", error.message);
  return listo();
}
