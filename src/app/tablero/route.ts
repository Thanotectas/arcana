import { requerirAdmin } from "@/lib/admin";
import { NOMBRES_MARCAS } from "@/lib/tablero/marcas";
import { paginaTablero } from "@/lib/tablero/pagina";

export const dynamic = "force-dynamic";

/**
 * Tablero en vivo de las marcas. Es una página propia (sin el encabezado ni los contadores de Arcana, para que abrirla
 * no sume visitas). En producción pide la cuenta de administración; en las vistas previas la protege Vercel.
 */
export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") await requerirAdmin();
  return new Response(paginaTablero(NOMBRES_MARCAS), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" },
  });
}
