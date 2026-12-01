import { cronAutorizado } from "@/lib/cron";
import { correoConfigurado } from "@/lib/correo";
import { enviarPromoExtendida } from "@/lib/correos/promo-extendida";

export const maxDuration = 300;

/**
 * Black Friday extendido del 1 de diciembre de 2026 (vercel.json; envío autorizado por el dueño): manda el correo a
 * quien falte mientras la promoción esté vigente; después no hace nada (cada persona lo recibe una sola vez).
 * También se puede enviar desde /admin/promo-extendida.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (!correoConfigurado()) return Response.json({ error: "sin_resend_api_key" }, { status: 503 });
  return Response.json(await enviarPromoExtendida());
}
