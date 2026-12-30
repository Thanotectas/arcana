import { after, NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { CABECERA_IDIOMA, rutaIdioma } from "@/lib/i18n/rutas";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";
import { COOKIE_ORIGEN, leerOrigen, OPCIONES_COOKIE_ORIGEN, serializarOrigen } from "@/lib/origen/comun";
import { esTema, PAGINA_TEMA } from "@/lib/redes/venta-chat";
import { registrarClic } from "@/lib/redes/hub";

const REDES: Record<string, string> = { ig: "instagram", fb: "facebook" };
/** Los robots de Meta abren cada enlace que Sibila manda para armar la vista previa: no cuentan como personas. */
const ROBOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|facebookcatalog|meta-external|headless|curl|wget|python|node-fetch|axios/i;

/**
 * miarcana.com/<idioma>/chat/<ig|fb>/<tema>: el enlace que Sibila manda en los mensajes directos. Anota el clic, deja el
 * origen «chat · tema» (para saber qué cuentas y compras salieron de ahí) y lleva a la página de esa lectura.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ red: string; tema: string }> }) {
  const { red, tema } = await params;
  const cabecera = request.headers.get(CABECERA_IDIOMA);
  const idioma = cabecera && esIdioma(cabecera) ? cabecera : IDIOMA_PREDETERMINADO;
  const fuente = REDES[red];
  const url = request.nextUrl.clone();
  url.search = "";
  url.pathname = rutaIdioma(fuente && esTema(tema) ? PAGINA_TEMA[tema].ruta : "/", idioma);
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store");
  if (!fuente || !esTema(tema)) return res;

  const agente = request.headers.get("user-agent") ?? "";
  if (agente && !ROBOTS.test(agente)) {
    const dispositivo = /mobi|android|iphone|ipad/i.test(agente) ? "movil" : "escritorio";
    after(() => registrarClic(getSupabaseAdmin(), { red: fuente, origen: `chat-${idioma}-${tema}`, dispositivo }).catch((e) => console.error("[venta chat] clic:", e instanceof Error ? e.message : e)));
  }
  // Si ya venía de esta misma red, el chat es más preciso que «enlace»; si la trajo otra red, se respeta la primera.
  const previo = leerOrigen(request.cookies.get(COOKIE_ORIGEN)?.value);
  if (!previo || previo.fuente === fuente) {
    res.cookies.set(COOKIE_ORIGEN, serializarOrigen({ fuente, medio: "chat", campana: `${idioma}-${tema}` }), { ...OPCIONES_COOKIE_ORIGEN, secure: process.env.NODE_ENV === "production" });
  }
  return res;
}
