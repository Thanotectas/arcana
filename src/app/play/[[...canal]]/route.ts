import { after, NextResponse, type NextRequest } from "next/server";
import { esBot } from "@/lib/embudo/visitas";
import { anotarEventoApp, sistemaDe } from "@/lib/embudo/app";
import { getIdioma } from "@/lib/i18n/servidor";
import { rutaIdioma } from "@/lib/i18n/rutas";
import { canalPlay, enlacePlay, instalarDesdePlay, paisVisita } from "@/lib/marca/play";
import { redirigirConOrigen } from "@/lib/origen";

/**
 * miarcana.com/play[/red[/campaña]]: el enlace que se pone en bios, comentarios fijados y videos (/ar/play/ig, /play/yt/amor-2027).
 * - Android donde la app vende: a la ficha de Google Play, con la red y la campaña marcadas.
 * - iPhone, computador o un país donde la app no vende: a /app, para instalar la versión web.
 * - Quien ya está dentro de la app de Google Play: a su inicio.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ canal?: string[] }> }) {
  const [{ canal: partes }, idioma] = await Promise.all([params, getIdioma()]);
  const { fuente, campana, canal } = canalPlay(partes);
  const agente = request.headers.get("user-agent") ?? "";
  const pais = paisVisita(request.headers.get("x-vercel-ip-country"), request.nextUrl.searchParams.get("pais"));
  const interna = (ruta: string) => redirigirConOrigen(request, fuente, rutaIdioma(ruta, idioma).split("/").filter(Boolean), campana);

  let respuesta: NextResponse;
  if (request.cookies.get("plataforma")?.value === "android") respuesta = interna("/inicio");
  else if (instalarDesdePlay(pais, agente)) {
    respuesta = NextResponse.redirect(enlacePlay(fuente, "red", `${campana}-${idioma}`));
    if (!esBot(agente)) after(() => anotarEventoApp({ evento: "ir_play", sistema: sistemaDe(agente), plataforma: "web", pais, canal }));
  } else respuesta = interna("/app");
  // El destino depende del celular y del país: que nadie lo guarde.
  respuesta.headers.set("Cache-Control", "no-store");
  return respuesta;
}
