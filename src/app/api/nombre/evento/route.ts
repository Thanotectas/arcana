import type { NextRequest } from "next/server";
import { esBot, paisValido } from "@/lib/embudo/visitas";
import { COOKIE_ORIGEN, leerOrigen } from "@/lib/origen/comun";
import { anotarNombre } from "@/lib/abjad/libre";
import { mercadoNombre } from "@/lib/abjad/libre-textos";

const DESDE_EL_NAVEGADOR = ["visita", "resultado", "compartido"] as const;

/** Pasos de la lectura del nombre sin cuenta: visita, resultado visto y compartido. La cuenta creada la anota la página. */
export async function POST(request: NextRequest) {
  const listo = () => new Response(null, { status: 204 });
  const sitio = request.headers.get("sec-fetch-site");
  if ((sitio && sitio !== "same-origin") || esBot(request.headers.get("user-agent"))) return listo();
  const cuerpo = (await request.json().catch(() => null)) as { evento?: unknown; idioma?: unknown; compartido?: unknown } | null;
  const evento = DESDE_EL_NAVEGADOR.find((e) => e === cuerpo?.evento);
  const idioma = mercadoNombre(cuerpo?.idioma);
  if (!evento || !idioma) return listo();
  await anotarNombre(evento, {
    idioma,
    origen: cuerpo?.compartido === true ? "compartido" : (leerOrigen(request.cookies.get(COOKIE_ORIGEN)?.value)?.fuente ?? null),
    pais: paisValido(request.headers.get("x-vercel-ip-country")),
  });
  return listo();
}
