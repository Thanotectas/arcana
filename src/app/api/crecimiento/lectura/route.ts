import { timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Lectura diaria de la app de crecimiento: totales de 30 días del embudo y de la consulta con Sibila, y las
 * referencias de lo publicado solo por el sistema, y visitas, cuentas y compras reales por red e idioma.
 * Solo lectura, solo totales: sin nombres, correos ni textos.
 * Sin CRECIMIENTO_LECTURA_CLAVE responde 404, así que unir esto no abre nada hasta que se ponga la clave.
 */
function claveValida(recibida: string | null) {
  const esperada = (process.env.CRECIMIENTO_LECTURA_CLAVE ?? "").trim();
  if (esperada.length < 24) return null;
  const a = Buffer.from(recibida ?? ""), b = Buffer.from(esperada);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const ok = claveValida(request.headers.get("x-clave"));
  if (ok === null) return new Response("No encontrado", { status: 404 });
  if (!ok) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { data, error } = await getSupabaseAdmin().rpc("crecimiento_lectura");
  if (error) return Response.json({ error: "No se pudo leer" }, { status: 500 });
  return Response.json(data, { headers: { "cache-control": "no-store" } });
}
