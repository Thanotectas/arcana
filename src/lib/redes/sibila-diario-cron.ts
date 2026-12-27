import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { generarTexto } from "@/lib/ia";
import { horoscopoDelDia } from "@/lib/horoscopo";
import { SIGNOS } from "@/lib/zodiaco";
import { instagramDeIdioma } from "./instagram";
import { paginaIdiomaConfigurada } from "./facebook";
import { BUCKET, asegurarBucket } from "./reel";
import { juegosDelDia, textoPostFecha, videoFechaArabe } from "./sibila-fecha";
import { consejoDelHoroscopo, consejoValido, mayuscula, textoPost, tituloYoutube, videoEligeSibila, videoSignosHoy, IDIOMAS_DIARIO, type IdiomaDiario } from "./sibila-diario";

type Admin = SupabaseClient<Database>;
type Formato = "signos" | "elige";

/**
 * Hora de publicación (Bogotá, UTC−5) de cada video, lejos de las que ya usa la cola de videos hechos aparte
 * (es 09:00/18:00, ar 12:00, hi 10:00, tr 07:00/14:00, en 07:00/10:00) y en buena hora local de cada público.
 */
const HORAS: Record<IdiomaDiario, Record<Formato, string>> = {
  es: { signos: "07:30", elige: "20:30" }, // Bogotá
  ar: { signos: "05:00", elige: "13:30" }, // 13:00 y 21:30 en Riad
  hi: { signos: "07:00", elige: "09:30" }, // 17:30 y 20:00 en la India
  tr: { signos: "03:30", elige: "11:30" }, // 11:30 y 19:30 en Estambul
  en: { signos: "08:30", elige: "15:30" },
};

/**
 * Pausas por idioma, con fechas de Bogotá incluidas. Alejandro pidió el 27 dic 2026 quitar los dos videos en árabe
 * mientras sale la serie «Tu amor en 2027» (28 dic – 8 ene); el 9 de enero vuelven solos.
 */
const PAUSAS: { idioma: IdiomaDiario; desde: string; hasta: string }[] = [{ idioma: "ar", desde: "2026-12-28", hasta: "2027-01-08" }];

export function enPausa(fecha: string, idioma: IdiomaDiario) {
  return PAUSAS.some((p) => p.idioma === idioma && fecha >= p.desde && fecha <= p.hasta);
}

/** Idiomas activos: SIBILA_DIARIO=1 (todos) o una lista («es,ar»). Sin la variable, o con «0», está apagado. */
export function idiomasActivos(): IdiomaDiario[] {
  const v = (process.env.SIBILA_DIARIO ?? "").trim();
  if (!v || v === "0") return [];
  if (v === "1") return [...IDIOMAS_DIARIO];
  const pedidos = v.split(",").map((x) => x.trim());
  return IDIOMAS_DIARIO.filter((i) => pedidos.includes(i));
}

/**
 * Los 12 consejos del día (el de la última línea del horóscopo de miarcana.com/horoscopo). Si un horóscopo guardado
 * salió cortado o con el consejo en otro idioma, se pide una frase corta aparte, apoyada en ese mismo texto.
 */
export async function consejosDelDia(fecha: string, idioma: IdiomaDiario): Promise<string[]> {
  return Promise.all(
    SIGNOS.map(async (signo) => {
      const texto = await horoscopoDelDia(signo, idioma, fecha);
      const consejo = consejoDelHoroscopo(texto);
      if (consejoValido(consejo, idioma, texto)) return mayuscula(consejo, idioma);
      const nuevo = await generarTexto(
        `Este es el horóscopo de hoy para ${signo.nombre}:\n\n${texto}\n\nEscribe solo el consejo del día para ese signo, en una frase de 60 a 100 caracteres, sin etiqueta, sin comillas y sin firma, que salga de lo que dice el horóscopo. Nada de promesas ni de salud o dinero concretos.`,
        "",
        { effort: "low", maxTokens: 120, idioma, nivel: "economico" },
      );
      return mayuscula(consejoDelHoroscopo(nuevo.split("\n").filter(Boolean).pop() ?? nuevo), idioma);
    }),
  );
}

function instante(fecha: string, hora: string) {
  return new Date(`${fecha}T${hora}:00-05:00`).toISOString();
}

/**
 * Arma los dos videos del día en un idioma, los sube al bucket y los deja en videos_programados (una fila por red),
 * de donde los publica el cron /api/cron/programados con sus reintentos. Si las filas del día ya existen, no repite.
 */
export async function programarDia(admin: Admin, fecha: string, idioma: IdiomaDiario) {
  if (enPausa(fecha, idioma)) return idioma === "ar" ? programarFechaArabe(admin, fecha) : { signos: "en_pausa", elige: "en_pausa" };
  await asegurarBucket(admin);
  const resultado: Record<Formato, string> = { signos: "", elige: "" };
  for (const formato of ["signos", "elige"] as const) {
    const archivo = `sibila-${formato}-${fecha}-${idioma}.mp4`;
    const { count } = await admin.from("videos_programados").select("id", { count: "exact", head: true }).eq("archivo", archivo);
    if (count) {
      resultado[formato] = "ya_programado";
      continue;
    }
    const redes: ("instagram" | "facebook" | "youtube")[] = [];
    if (idioma !== "en" && (await instagramDeIdioma(idioma).catch(() => null))) redes.push("instagram");
    if (idioma === "es" || paginaIdiomaConfigurada(idioma)) redes.push("facebook");
    if (idioma === "es" || idioma === "en") redes.push("youtube");
    if (!redes.length) {
      resultado[formato] = "sin_cuentas";
      continue;
    }
    const video = formato === "signos" ? await videoSignosHoy(fecha, idioma, await consejosDelDia(fecha, idioma)) : await videoEligeSibila(fecha, idioma);
    const ruta = `programados/${Date.now()}-${archivo}`;
    const { error } = await admin.storage.from(BUCKET).upload(ruta, video, { contentType: "video/mp4", upsert: true, cacheControl: "86400" });
    if (error) throw new Error(`subir ${archivo}: ${error.message}`);
    const url = admin.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
    const filas = redes.map((red) => ({
      archivo,
      video: url,
      red,
      idioma,
      texto: textoPost(formato, fecha, idioma, red),
      titulo: red === "youtube" ? tituloYoutube(formato, fecha, idioma) : null,
      publicar_en: instante(fecha, HORAS[idioma][formato]),
      estado: "lista" as const,
    }));
    const { error: e2 } = await admin.from("videos_programados").insert(filas);
    if (e2) throw new Error(`programar ${archivo}: ${e2.message}`);
    resultado[formato] = `programado en ${redes.join(", ")}`;
  }
  return resultado;
}

/**
 * Mientras los diarios en árabe están en pausa, en sus mismas horas (05:00 y 13:30 Bogotá) salen dos videos que piden
 * la fecha de nacimiento (sibila-fecha.tsx), en Instagram y Facebook en árabe. Lejos de la serie «Tu amor en 2027»,
 * que sale a las 10:30–12:00. La respuesta automática de cada juego contesta los comentarios con la fecha.
 */
async function programarFechaArabe(admin: Admin, fecha: string) {
  await asegurarBucket(admin);
  const resultado: Record<string, string> = {};
  const horas = [HORAS.ar.signos, HORAS.ar.elige];
  const redes: ("instagram" | "facebook")[] = [];
  if (await instagramDeIdioma("ar").catch(() => null)) redes.push("instagram");
  if (paginaIdiomaConfigurada("ar")) redes.push("facebook");
  if (!redes.length) return { fecha: "sin_cuentas" };
  for (const [i, juego] of juegosDelDia(fecha).entries()) {
    const archivo = `sibila-fecha-${juego}-${fecha}-ar.mp4`;
    const { count } = await admin.from("videos_programados").select("id", { count: "exact", head: true }).eq("archivo", archivo);
    if (count) {
      resultado[juego] = "ya_programado";
      continue;
    }
    const video = await videoFechaArabe(fecha, juego);
    const ruta = `programados/${Date.now()}-${archivo}`;
    const { error } = await admin.storage.from(BUCKET).upload(ruta, video, { contentType: "video/mp4", upsert: true, cacheControl: "86400" });
    if (error) throw new Error(`subir ${archivo}: ${error.message}`);
    const url = admin.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
    const filas = redes.map((red) => ({ archivo, video: url, red, idioma: "ar" as const, texto: textoPostFecha(juego, red), titulo: null, publicar_en: instante(fecha, horas[i]), estado: "lista" as const }));
    const { error: e2 } = await admin.from("videos_programados").insert(filas);
    if (e2) throw new Error(`programar ${archivo}: ${e2.message}`);
    resultado[juego] = `programado en ${redes.join(", ")}`;
  }
  return resultado;
}
