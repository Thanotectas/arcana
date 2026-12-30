import type { NextRequest } from "next/server";
import { puedeVerTablero } from "@/lib/tablero/acceso";
import { leerMarca, periodoValido } from "@/lib/tablero/marcas";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Totales del tablero en vivo (/tablero). Solo lectura, solo administración. */
export async function GET(request: NextRequest) {
  if (!(await puedeVerTablero())) return Response.json({ error: "No encontrado" }, { status: 404 });
  const q = request.nextUrl.searchParams;
  const r = await leerMarca(q.get("marca"), periodoValido(q.get("periodo")), request.headers.get("x-vercel-oidc-token"));
  return Response.json(r, { headers: { "cache-control": "private, no-store" } });
}
