import { createClient } from "@/lib/supabase/server";
import { normalizarMarcas } from "@/lib/consulta-marcas";
import { VOZ_CONSULTA } from "@/lib/consulta";

export const maxDuration = 30;

/** Margen para escuchar la última respuesta después de que se acaba el tiempo. */
const GRACIA_MS = 5 * 60_000;
const MAXIMO_CARACTERES = 1200;

/** El mensaje como se dice: sin marcas (cartas, botones), sin enlaces y con «miarcana.com» pronunciable. */
function paraDecir(texto: string) {
  return normalizarMarcas(texto)
    .replace(/«(CARTA|PRODUCTO|ELEGIR|FOTO):[a-z0-9-]+»/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/miarcana\.com(\/[\w-]+)*/gi, "mi arcana punto com")
    .replace(/[*_#>`]/g, "")
    .replace(/\n{2,}/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, MAXIMO_CARACTERES);
}

/**
 * La última respuesta de Sibila en esta consulta, leída con su voz (ElevenLabs). Solo lee lo que Sibila ya escribió
 * en la consulta de la persona (no acepta texto libre), así nadie puede usarla para generar audio cualquiera.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  const clave = (process.env.ELEVENLABS_API_KEY ?? "").trim();
  if (!clave) return Response.json({ error: "sin_voz" }, { status: 503 });

  const [{ data: consulta }, { data: ultimo }] = await Promise.all([
    supabase.from("consultas").select("vence_en").eq("id", id).maybeSingle(),
    supabase.from("consultas_mensajes").select("texto").eq("consulta_id", id).eq("rol", "sibila").order("creado_en", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (!consulta || !ultimo) return Response.json({ error: "no_encontrada" }, { status: 404 });
  if (new Date(consulta.vence_en).getTime() < Date.now() - GRACIA_MS) return Response.json({ error: "tiempo_agotado" }, { status: 402 });
  const texto = paraDecir(ultimo.texto);
  if (!texto) return new Response(null, { status: 204 });

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ_CONSULTA}/stream?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": clave, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text: texto,
      model_id: "eleven_flash_v2_5",
      voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true },
    }),
  });
  if (!res.ok || !res.body) {
    console.error("[consulta] voz no disponible", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return Response.json({ error: "voz_no_disponible" }, { status: 502 });
  }
  return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
