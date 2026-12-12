import { createClient } from "@/lib/supabase/server";
import { esAdmin } from "@/lib/admin";
import { generarTexto } from "@/lib/ia";
import { manual } from "@/lib/conocimiento";
import { MAXIMO_FOTO_BASE64, TEMAS_FOTO, type TemaFoto } from "@/lib/consulta";

export const maxDuration = 60;

const NOMBRE_TEMA: Record<TemaFoto, string> = {
  mano: "lectura de la mano (quiromancia)",
  taza: "lectura del café o del chocolate en la taza",
  velas: "lectura de las velas (la llama, la cera y el humo)",
  huevo: "limpia con huevo (el huevo en el vaso de agua)",
  tabaco: "lectura del tabaco (la ceniza y el humo)",
};

/**
 * Foto durante una llamada o videollamada: Sibila habla con voz y no ve imágenes, así que el servidor mira la foto
 * con el manual de esa práctica y le devuelve lo que se ve (figuras, posiciones, formas), sin interpretar todavía.
 * Sibila la interpreta en voz alta. Solo con una consulta de voz o videollamada abierta de la persona (o administración).
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });

  const cuerpo = (await request.json().catch(() => null)) as { tema?: unknown; base64?: unknown } | null;
  const tema = (TEMAS_FOTO as readonly string[]).includes(String(cuerpo?.tema)) ? (cuerpo!.tema as TemaFoto) : null;
  const base64 = typeof cuerpo?.base64 === "string" ? cuerpo.base64.replace(/^data:image\/jpeg;base64,/, "") : "";
  if (!tema || !base64 || base64.length > MAXIMO_FOTO_BASE64 || !/^[A-Za-z0-9+/=]+$/.test(base64)) return Response.json({ error: "foto_invalida" }, { status: 400 });

  if (!esAdmin(user.email)) {
    const { data: abierta } = await supabase
      .from("consultas")
      .select("id")
      .eq("usuario_id", user.id)
      .in("modo", ["voz", "video"])
      .gt("vence_en", new Date(Date.now() - 60_000).toISOString())
      .limit(1)
      .maybeSingle();
    if (!abierta) return Response.json({ error: "sin_consulta" }, { status: 402 });
  }

  try {
    const descripcion = await generarTexto(
      `La persona te envió la foto para una ${NOMBRE_TEMA[tema]}. Describe con precisión lo que se ve, como lo necesita una lectora para interpretarlo con el manual: figuras o formas reconocibles y dónde están (arriba, abajo, borde, fondo, izquierda, derecha), líneas, manchas, colores, burbujas, hilos, lo que destaque. Entre 80 y 180 palabras, en español, en frases cortas. No interpretes todavía ni des consejos. Si la foto no sirve (oscura, borrosa, no se ve lo que hace falta), dilo en una frase y di qué foto pedir en su lugar.`,
      "Eres los ojos de Sibila: describes fotos para una lectura, con cuidado y sin inventar lo que no se ve.",
      { idioma: "es", effort: "medium", maxTokens: 600, imagenes: [{ mediaType: "image/jpeg", base64 }], conocimiento: manual(tema), funcion: "consulta-foto-voz" },
    );
    return Response.json({ descripcion: descripcion.trim() });
  } catch (e) {
    console.error("[foto-voz]", e instanceof Error ? e.message : e);
    return Response.json({ error: "fallo" }, { status: 502 });
  }
}
