import { createClient } from "@/lib/supabase/server";
import { normalizarMarcas, sinEtiquetasVoz } from "@/lib/consulta-marcas";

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
 * La última respuesta de Sibila en esta consulta, leída con su voz (ElevenLabs) y transmitida mientras se genera,
 * para que empiece a sonar enseguida (el navegador la usa como fuente de un <audio>). Solo lee lo que Sibila ya escribió
 * en la consulta de la persona (no acepta texto libre), así nadie puede usarla para generar audio cualquiera.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  const clave = (process.env.ELEVENLABS_API_KEY ?? "").trim();
  // La misma voz y el mismo modelo de los videos y reels de Sibila (variables de Vercel).
  const voz = (process.env.ELEVENLABS_VOICE_ID ?? "").trim();
  const modelo = (process.env.ELEVENLABS_MODEL ?? "").trim() || "eleven_v4";
  // eleven_v3 y v4 entienden las indicaciones de tono ([softly]…); los demás las leerían en voz alta.
  const expresivo = /eleven_v[34]/.test(modelo);
  if (!clave || !voz) return Response.json({ error: "sin_voz" }, { status: 503 });

  const [{ data: consulta }, { data: ultimo }] = await Promise.all([
    supabase.from("consultas").select("vence_en").eq("id", id).maybeSingle(),
    supabase.from("consultas_mensajes").select("texto").eq("consulta_id", id).eq("rol", "sibila").order("creado_en", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (!consulta || !ultimo) return Response.json({ error: "no_encontrada" }, { status: 404 });
  if (new Date(consulta.vence_en).getTime() < Date.now() - GRACIA_MS) return Response.json({ error: "tiempo_agotado" }, { status: 402 });
  const texto = expresivo ? paraDecir(ultimo.texto) : sinEtiquetasVoz(paraDecir(ultimo.texto));
  if (!texto) return new Response(null, { status: 204 });

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voz)}/stream?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": clave, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text: texto,
      model_id: modelo,
      // Los mismos ajustes de los reels, un poco más ágil para que suene a conversación.
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true, ...(expresivo ? {} : { speed: 1.1 }) },
    }),
  });
  if (!res.ok || !res.body) {
    console.error("[consulta] voz no disponible", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return Response.json({ error: "voz_no_disponible" }, { status: 502 });
  }
  return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
