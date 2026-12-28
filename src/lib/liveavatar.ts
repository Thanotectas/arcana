import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Videollamada con Sibila (prueba): LiveAvatar pone la cara y mueve los labios con la voz del agente de ElevenLabs
 * (modo LITE con el conector de ElevenLabs). El agente es una copia del de la llamada, con audio PCM a 24 kHz.
 *
 * Variables de Vercel: LIVEAVATAR_API_KEY (clave de LiveAvatar) y ELEVENLABS_LIVEAVATAR_KEY (clave de ElevenLabs
 * restringida a convai_read, user_read y voices_read). La de ElevenLabs se registra una sola vez en LiveAvatar como
 * secreto; su id (que no es la clave) queda en la tabla ajustes.
 */
const API = "https://api.liveavatar.com";
export const AGENTE_VIDEOLLAMADA = "agent_1901m9nj3hese64ax0xyw4g1z27w";
const AJUSTE_SECRETO = "liveavatar_secreto_elevenlabs";

/** Avatares de la biblioteca de LiveAvatar más parecidas a Sibila (la cuenta gratis no permite la suya). */
export const AVATARES_PRUEBA = [
  { id: "cf775668-bdbb-46ae-9e3d-b66dadb4846b", nombre: "Natalie (Serious)" },
  { id: "f86e8b45-3389-424a-b3d7-7f6e8729e36d", nombre: "Marianne in Black Suit" },
  { id: "3fb34e60-2665-4123-98f0-e2054ff243f1", nombre: "Maya (Serious)" },
] as const;

function clave() {
  const c = (process.env.LIVEAVATAR_API_KEY ?? "").trim();
  if (!c) throw new Error("Falta LIVEAVATAR_API_KEY en Vercel");
  return c;
}

async function pedir<T>(ruta: string, init: RequestInit & { bearer?: string }): Promise<T> {
  const { bearer, ...resto } = init;
  const res = await fetch(`${API}${ruta}`, {
    ...resto,
    headers: {
      "Content-Type": "application/json",
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : { "X-API-KEY": clave() }),
      ...(resto.headers ?? {}),
    },
  });
  const cuerpo = (await res.json().catch(() => null)) as { data?: T; message?: string } | null;
  if (!res.ok || !cuerpo?.data) throw new Error(`LiveAvatar ${ruta} ${res.status}: ${cuerpo?.message ?? "sin respuesta"}`);
  return cuerpo.data;
}

/** El id del secreto de ElevenLabs en LiveAvatar; si todavía no existe, lo registra con ELEVENLABS_LIVEAVATAR_KEY. */
async function secretoElevenLabs() {
  const admin = getSupabaseAdmin();
  const { data } = await admin.from("ajustes").select("valor").eq("clave", AJUSTE_SECRETO).maybeSingle();
  if (data?.valor) return data.valor;
  const valor = (process.env.ELEVENLABS_LIVEAVATAR_KEY ?? "").trim();
  if (!valor) throw new Error("Falta ELEVENLABS_LIVEAVATAR_KEY en Vercel");
  const creado = await pedir<{ id: string }>("/v1/secrets", {
    method: "POST",
    body: JSON.stringify({ secret_name: "ElevenLabs Arcana", secret_value: valor, secret_type: "ELEVENLABS_API_KEY" }),
  });
  await admin.from("ajustes").upsert({ clave: AJUSTE_SECRETO, valor: creado.id, actualizado_en: new Date().toISOString() });
  return creado.id;
}

/** Abre una sesión de videollamada y devuelve lo que el navegador necesita para entrar a la sala de LiveKit. */
export async function iniciarVideollamada({ avatarId, variables, segundos }: { avatarId: string; variables: Record<string, string>; segundos: number }) {
  const secreto = await secretoElevenLabs();
  const { session_token } = await pedir<{ session_id: string; session_token: string }>("/v1/sessions/token", {
    method: "POST",
    body: JSON.stringify({
      mode: "LITE",
      avatar_id: avatarId,
      max_session_duration: segundos,
      video_settings: { quality: "high", encoding: "H264" },
      elevenlabs_agent_config: { secret_id: secreto, agent_id: AGENTE_VIDEOLLAMADA, dynamic_variables: variables },
    }),
  });
  const sesion = await pedir<{ session_id: string; livekit_url: string; livekit_client_token: string; max_session_duration?: number }>("/v1/sessions/start", {
    method: "POST",
    bearer: session_token,
  });
  return { sesion: sesion.session_id, url: sesion.livekit_url, token: sesion.livekit_client_token, segundos: sesion.max_session_duration ?? segundos };
}

export async function pararVideollamada(sesion: string) {
  await pedir<unknown>("/v1/sessions/stop", { method: "POST", body: JSON.stringify({ session_id: sesion, reason: "USER_CLOSED" }) }).catch(() => null);
}
