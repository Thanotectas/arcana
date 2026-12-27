import type { NextRequest } from "next/server";
import { esBot } from "@/lib/embudo/visitas";
import { anotarEventoApp, sistemaDe, type EventoApp } from "@/lib/embudo/app";

const EVENTOS: readonly EventoApp[] = ["instalada", "abierta", "ir_play", "resena"];

/**
 * Instalación o primera apertura de Arcana instalada (ContarApp lo manda una vez por dispositivo) y toques en los botones
 * que llevan a Google Play (EnlacePlay, PedirResena). Anónimo.
 */
export async function POST(request: NextRequest) {
  const sitio = request.headers.get("sec-fetch-site");
  const agente = request.headers.get("user-agent") ?? "";
  if ((sitio && sitio !== "same-origin") || esBot(agente)) return new Response(null, { status: 204 });
  const cuerpo = (await request.json().catch(() => null)) as { evento?: unknown; canal?: unknown } | null;
  const evento = EVENTOS.find((e) => e === cuerpo?.evento);
  if (!evento) return new Response(null, { status: 400 });
  const galleta = request.cookies.get("plataforma")?.value;
  const deApp = evento === "instalada" || evento === "abierta";
  await anotarEventoApp({
    evento,
    sistema: sistemaDe(agente),
    plataforma: galleta === "android" ? "android" : deApp || galleta === "pwa" ? "pwa" : "web",
    pais: request.headers.get("x-vercel-ip-country"),
    canal: !deApp && typeof cuerpo?.canal === "string" && /^[a-z0-9:-]{1,64}$/.test(cuerpo.canal) ? cuerpo.canal : null,
  });
  return new Response(null, { status: 204 });
}
