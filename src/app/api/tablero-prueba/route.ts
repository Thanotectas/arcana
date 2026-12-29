import type { NextRequest } from "next/server";
import { NOMBRES_MARCAS } from "@/lib/tablero/marcas";
import { paginaTablero } from "@/lib/tablero/pagina";
import { tokenDelTableroValido } from "@/lib/tablero/oidc-prueba";

export const dynamic = "force-dynamic";

// Solo para probar en vista previa: marco angosto de celular y validación del token. No va a producción.
export async function GET(request: NextRequest) {
  if (process.env.VERCEL_ENV !== "preview") return new Response(null, { status: 404 });
  if (request.nextUrl.searchParams.get("que") === "token") {
    const t = request.headers.get("x-vercel-oidc-token");
    const d = t ? JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()) : null;
    return Response.json({ hay: Boolean(t), iss: d?.iss, aud: d?.aud, sub: d?.sub, valido: await tokenDelTableroValido(t ? `Bearer ${t}` : null) });
  }
  const ancho = Number(request.nextUrl.searchParams.get("ancho")) || 390, alto = Number(request.nextUrl.searchParams.get("alto")) || 900;
  const oscuro = request.nextUrl.searchParams.get("oscuro");
  let doc = paginaTablero(NOMBRES_MARCAS);
  if (oscuro) doc = doc.replace("color-scheme:light dark", "color-scheme:dark");
  const marca = request.nextUrl.searchParams.get("marca"), per = request.nextUrl.searchParams.get("per");
  doc = doc.replace("<script>", `<script>localStorage.setItem('tablero_marca','${marca === "sinvueltas" ? "sinvueltas" : "arcana"}');localStorage.setItem('tablero_per','${per === "30d" ? "30d" : per === "7d" ? "7d" : "hoy"}');</script><script>`);
  return new Response(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#888"><iframe style="border:0;width:${ancho}px;height:${alto}px" srcdoc="${doc.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></iframe>`, { headers: { "content-type": "text/html; charset=utf-8" } });
}
