import type { NextRequest } from "next/server";
import { esBot, paisValido } from "@/lib/embudo/visitas";
import { COOKIE_ORIGEN, leerOrigen } from "@/lib/origen/comun";
import { EVENTOS_BODA, PAGINAS_BODA, anotarBoda } from "@/lib/boda/estado";
import { idiomaBoda } from "@/lib/boda/textos";

/** Pasos de /gunas y /vivah-yog: visita, resultado visto, compartido y toque hacia la lectura de pago. */
export async function POST(request: NextRequest) {
  const listo = () => new Response(null, { status: 204 });
  const sitio = request.headers.get("sec-fetch-site");
  if ((sitio && sitio !== "same-origin") || esBot(request.headers.get("user-agent"))) return listo();
  const cuerpo = (await request.json().catch(() => null)) as { evento?: unknown; pagina?: unknown; idioma?: unknown; compartido?: unknown } | null;
  const evento = EVENTOS_BODA.find((e) => e === cuerpo?.evento);
  const pagina = PAGINAS_BODA.find((p) => p === cuerpo?.pagina);
  const idioma = idiomaBoda(cuerpo?.idioma);
  if (!evento || !pagina || !idioma) return listo();
  await anotarBoda(evento, {
    pagina,
    idioma,
    origen: cuerpo?.compartido === true ? "compartido" : (leerOrigen(request.cookies.get(COOKIE_ORIGEN)?.value)?.fuente ?? null),
    pais: paisValido(request.headers.get("x-vercel-ip-country")),
  });
  return listo();
}
