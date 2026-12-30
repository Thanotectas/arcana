import type { NextRequest } from "next/server";
import { esBot, paisValido } from "@/lib/embudo/visitas";
import { COOKIE_ORIGEN, leerOrigen } from "@/lib/origen/comun";
import { ipDe } from "@/lib/chat-visitas";
import { estadoNombreLibre, mensajeDeSibila, pedirPermiso, personaDe } from "@/lib/abjad/libre";
import { mercadoNombre } from "@/lib/abjad/libre-textos";

export const maxDuration = 30;

/** El mensaje corto de Sibila para un nombre, sin cuenta. Con tope por visitante y por día; sin mensaje, la página deja el texto fijo. */
export async function POST(request: NextRequest) {
  const nada = (motivo: string) => Response.json({ mensaje: null, motivo }, { headers: { "Cache-Control": "no-store" } });
  const sitio = request.headers.get("sec-fetch-site");
  const agente = request.headers.get("user-agent");
  if ((sitio && sitio !== "same-origin") || esBot(agente)) return nada("origen");
  const cuerpo = (await request.json().catch(() => null)) as { nombre?: unknown; escritura?: unknown; idioma?: unknown } | null;
  const idioma = mercadoNombre(cuerpo?.idioma);
  const estado = await estadoNombreLibre();
  if (!idioma || !estado.mensaje || !estado.mercados.includes(idioma)) return nada("apagado");
  const persona = personaDe(cuerpo?.nombre, cuerpo?.escritura, idioma);
  if (!persona) return nada("nombre");
  const datos = { idioma, origen: leerOrigen(request.cookies.get(COOKIE_ORIGEN)?.value)?.fuente ?? null, pais: paisValido(request.headers.get("x-vercel-ip-country")) };
  if (!(await pedirPermiso(ipDe(request), agente ?? "", datos))) return nada("limite");
  try {
    return Response.json({ mensaje: await mensajeDeSibila(persona.nombre, persona.escritura, idioma) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[nombre libre] mensaje:", e instanceof Error ? e.message : e);
    return nada("error");
  }
}
