import "server-only";
import { getSupabaseAdmin } from "../supabase/admin";
import { generarTexto } from "../ia";
import { conFirma } from "../horoscopo";
import { LOCALE_INTL, type Idioma } from "../i18n/idiomas";
import { SLUGS_RASHI, fechaIndia, gocharDe, instanteIndia, panchangDe, resumenGochar } from "./cielo";

const enCurso = new Map<string, Promise<string>>();

/** Quita un título inicial si el modelo lo puso (la página ya tiene el suyo): el texto empieza con el párrafo general. */
const sinTitulo = (texto: string) => texto.replace(/^\s*#{1,3}[^\n]*\n+/, "");

const RASHI_LEGIBLE = ["Mesha (Aries)", "Vrishabha (Tauro)", "Mithuna (Géminis)", "Karka (Cáncer)", "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Escorpio)", "Dhanu (Sagitario)", "Makara (Capricornio)", "Kumbha (Acuario)", "Meena (Piscis)"];

/**
 * Rashifal diario (horóscopo védico por signo lunar), generado una vez por día, rashi e idioma y guardado en la
 * tabla `horoscopos` con el signo «rashi-<slug>». Gratis: atrae tráfico de la India.
 */
export async function rashifalDelDia(rashi: number, idioma: Idioma, fecha = fechaIndia()): Promise<string> {
  const signo = `rashi-${SLUGS_RASHI[rashi]}`;
  const admin = getSupabaseAdmin();
  const { data } = await admin.from("horoscopos").select("contenido").eq("signo", signo).eq("fecha", fecha).eq("idioma", idioma).maybeSingle();
  if (data?.contenido) return conFirma(sinTitulo(data.contenido as string), idioma);

  const clave = `${signo}:${fecha}:${idioma}`;
  const pendiente = enCurso.get(clave);
  if (pendiente) return pendiente;

  const tarea = (async () => {
    const instante = instanteIndia(fecha);
    const fechaLegible = new Date(`${fecha}T12:00:00Z`).toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const texto = await generarTexto(
      `Escribe el rashifal (horóscopo védico del día) para el rashi lunar ${RASHI_LEGIBLE[rashi]}, ${fechaLegible}.\n` +
        `${resumenGochar(rashi, gocharDe(rashi, instante), panchangDe(instante))}\n` +
        "Es astrología védica (Jyotish), leída desde la Luna de nacimiento: apóyate en ese gochar real. Nombra dónde transita Chandra hoy y al menos otro graha (por ejemplo Shani, Guru o Rahu), en palabras sencillas (no digas «casa 7 desde la Luna»: di «tu zona de la pareja» o similar), y que lo que anuncias coincida con los tránsitos favorables o que piden cuidado. " +
        "Usa con naturalidad los nombres indios de los grahas (Surya, Chandra, Mangal, Budh, Guru, Shukra, Shani, Rahu, Ketu) y del tithi si aporta. Nada de miedo ni promesas: los tránsitos difíciles se cuentan como algo que pide paciencia. " +
        "Estructura: un párrafo general (60-80 palabras), luego ## Amor y familia, ## Trabajo y dinero, ## Bienestar (40-60 palabras cada uno; en bienestar habla de ánimo, descanso y energía, nunca de enfermedades) y una línea final que empiece con «Consejo del día:» (esa etiqueta y los títulos traducidos al idioma de la respuesta; en hindi: ## प्रेम और परिवार, ## काम और धन, ## मन और ऊर्जा, «आज की सलाह:»). Sin título general ni firma. Total: 220 a 300 palabras.",
      "",
      { effort: "low", maxTokens: 900, idioma, nivel: "economico" },
    );
    await admin.from("horoscopos").upsert({ signo, fecha, idioma, contenido: texto }, { onConflict: "signo,fecha,idioma" });
    return conFirma(sinTitulo(texto), idioma);
  })();

  enCurso.set(clave, tarea);
  try {
    return await tarea;
  } finally {
    enCurso.delete(clave);
  }
}
