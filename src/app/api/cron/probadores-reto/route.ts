import { cronAutorizado } from "@/lib/cron";
import { correoConfigurado } from "@/lib/correo";
import { enviarProbadoresReto } from "@/lib/correos/probadores-reto";

export const maxDuration = 120;

/** Correo a los probadores de Google Play (vercel.json; envío autorizado por el dueño el 2 dic 2026). Una vez por persona; después del 3 de diciembre no hace nada. */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (!correoConfigurado()) return Response.json({ error: "sin_resend_api_key" }, { status: 503 });
  return Response.json(await enviarProbadoresReto());
}
