import type { NextRequest } from "next/server";
import { leerPar } from "@/lib/mitades/almacen";
import { imagenEnlace, imagenHistoria } from "@/lib/mitades/imagen";

/** La imagen del enlace en el chat (?f=enlace) o la de historias (?f=historia). Solo quien tiene el enlace conoce el código. */
export async function GET(r: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const par = await leerPar((await params).codigo).catch(() => null);
  if (!par) return new Response(null, { status: 404 });
  const imagen = await (r.nextUrl.searchParams.get("f") === "historia" ? imagenHistoria(par) : imagenEnlace(par));
  return new Response(new Uint8Array(imagen), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=600" } });
}
