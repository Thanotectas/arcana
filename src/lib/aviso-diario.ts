import "server-only";
import type { Perfil } from "@/lib/dal";
import { esIdioma, IDIOMA_PREDETERMINADO, type Idioma } from "@/lib/i18n/idiomas";
import type { CargaPush } from "@/lib/push";
import { cieloDeHoyDePerfil } from "@/lib/diario";
import { extractoPlano } from "@/lib/lecturas/memoria";
import { diccionario } from "@/lib/i18n/diccionarios";
import { plantilla } from "@/lib/i18n/formato";
import { signoPorId } from "@/lib/zodiaco";

/**
 * Aviso de la mañana: llega a las 8 en la hora local de cada persona (no a la misma hora para todos), con la carta del
 * día gratis y la racha de días seguidos. Quien está en el Círculo recibe en su lugar su mensaje de «Tu cielo hoy».
 */
export const HORA_AVISO = 8;

/** Zona horaria por país, para quien no guardó su lugar de nacimiento. */
const ZONA_PAIS: Record<string, string> = {
  CO: "America/Bogota", MX: "America/Mexico_City", PE: "America/Lima", EC: "America/Guayaquil", VE: "America/Caracas",
  CL: "America/Santiago", AR: "America/Argentina/Buenos_Aires", UY: "America/Montevideo", PY: "America/Asuncion",
  BO: "America/La_Paz", GT: "America/Guatemala", SV: "America/El_Salvador", HN: "America/Tegucigalpa",
  NI: "America/Managua", CR: "America/Costa_Rica", PA: "America/Panama", DO: "America/Santo_Domingo",
  PR: "America/Puerto_Rico", CU: "America/Havana", ES: "Europe/Madrid", US: "America/New_York", CA: "America/Toronto",
  BR: "America/Sao_Paulo", PT: "Europe/Lisbon", FR: "Europe/Paris", BE: "Europe/Brussels", CH: "Europe/Zurich",
  GB: "Europe/London", DE: "Europe/Berlin", IT: "Europe/Rome", TR: "Europe/Istanbul",
  SA: "Asia/Riyadh", AE: "Asia/Dubai", QA: "Asia/Qatar", KW: "Asia/Kuwait", BH: "Asia/Bahrain", OM: "Asia/Muscat",
  EG: "Africa/Cairo", JO: "Asia/Amman", LB: "Asia/Beirut", IQ: "Asia/Baghdad", SY: "Asia/Damascus", YE: "Asia/Aden",
  PS: "Asia/Hebron", MA: "Africa/Casablanca", DZ: "Africa/Algiers", TN: "Africa/Tunis", LY: "Africa/Tripoli",
  SD: "Africa/Khartoum", IN: "Asia/Kolkata", PK: "Asia/Karachi", BD: "Asia/Dhaka", NP: "Asia/Kathmandu",
  ID: "Asia/Jakarta", MY: "Asia/Kuala_Lumpur", PH: "Asia/Manila",
};

/** Si no hay país ni lugar: la zona más probable según el idioma. */
const ZONA_IDIOMA: Record<Idioma, string> = {
  es: "America/Bogota", en: "America/New_York", pt: "America/Sao_Paulo", fr: "Europe/Paris",
  tr: "Europe/Istanbul", ar: "Asia/Riyadh", id: "Asia/Jakarta", hi: "Asia/Kolkata",
};

export function idiomaDe(perfil: Pick<Perfil, "idioma">): Idioma {
  return esIdioma(perfil.idioma) ? perfil.idioma : IDIOMA_PREDETERMINADO;
}

export function zonaDe(perfil: Pick<Perfil, "zona_horaria" | "idioma"> & { pais?: string | null }): string {
  return perfil.zona_horaria || ZONA_PAIS[(perfil.pais ?? "").toUpperCase()] || ZONA_IDIOMA[idiomaDe(perfil)];
}

/** Fecha (YYYY-MM-DD) y hora local en una zona. */
export function relojLocal(zona: string, ahora = new Date()) {
  try {
    const partes = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
        .formatToParts(ahora)
        .map((p) => [p.type, p.value]),
    );
    return { fecha: `${partes.year}-${partes.month}-${partes.day}`, hora: Number(partes.hour) };
  } catch {
    return { fecha: ahora.toISOString().slice(0, 10), hora: ahora.getUTCHours() };
  }
}

function diaAnterior(fecha: string) {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Días seguidos con actividad que terminan ayer (hoy todavía no cuenta: el aviso es para no romperla). */
export function rachaHastaAyer(dias: ReadonlySet<string>, hoy: string) {
  let n = 0;
  for (let d = diaAnterior(hoy); dias.has(d); d = diaAnterior(d)) n++;
  return n;
}

const TEXTOS: Record<Idioma, { titulo: string; racha: string; cuerpo: string }> = {
  es: { titulo: "Tu carta del día ✨", racha: "🔥 {n} días seguidos con Arcana", cuerpo: "Sibila ya barajó tus cartas. Mira qué te dice hoy, es gratis." },
  en: { titulo: "Your card of the day ✨", racha: "🔥 {n}-day streak with Arcana", cuerpo: "Sibila has shuffled your cards. See what today holds, it's free." },
  pt: { titulo: "Sua carta do dia ✨", racha: "🔥 {n} dias seguidos com a Arcana", cuerpo: "A Sibila já embaralhou suas cartas. Veja o que o dia de hoje traz, é grátis." },
  fr: { titulo: "Ta carte du jour ✨", racha: "🔥 {n} jours d'affilée avec Arcana", cuerpo: "Sibila a mélangé tes cartes. Découvre ce que t'apporte aujourd'hui, c'est gratuit." },
  tr: { titulo: "Günün kartı ✨", racha: "🔥 Arcana ile {n} gün üst üste", cuerpo: "Sibila kartlarını karıştırdı. Bugün sana ne söylediğine bak, ücretsiz." },
  ar: { titulo: "ورقة يومك ✨", racha: "🔥 {n} أيام متتالية مع أركانا", cuerpo: "خلطت سيبيلا الأوراق، وورقة اليوم بانتظارك مجانًا." },
  id: { titulo: "Kartu harianmu ✨", racha: "🔥 {n} hari berturut-turut bersama Arcana", cuerpo: "Sibila sudah mengocok kartumu. Lihat pesan hari ini, gratis." },
  hi: { titulo: "आज का कार्ड ✨", racha: "🔥 Arcana के साथ लगातार {n} दिन", cuerpo: "सिबिला ने कार्ड फेंट दिए हैं। देखिए आज का संदेश, मुफ़्त।" },
};

/** Aviso de la carta del día (para quien no tiene mensaje del Círculo). Con racha de 2 días o más, la racha va de título. */
export function avisoCartaDelDia(idioma: Idioma, racha: number): CargaPush {
  const t = TEXTOS[idioma] ?? TEXTOS.es;
  return {
    titulo: racha >= 2 ? t.racha.replace("{n}", String(racha)) : t.titulo,
    cuerpo: t.cuerpo,
    url: "/tarot?tirada=tarot_carta",
    tag: "arcana-hoy",
  };
}

/** Aviso de «Tu cielo hoy» (Círculo): el título del mensaje y su línea «Hoy:», o el cielo del día si no hay mensaje. */
export function avisoCielo(perfil: Perfil, contenido: string | undefined): CargaPush | null {
  const t = diccionario(idiomaDe(perfil));
  if (contenido) {
    const titulo = contenido.match(/^##\s*(.+)$/m)?.[1]?.replace(/[*_]/g, "").trim();
    const hoy = contenido.match(/^\**(Hoy|Today|Hoje):\**\s*(.+)$/m)?.[2]?.replace(/[*_]/g, "").trim();
    const cuerpo = [titulo, hoy ?? extractoPlano(contenido, 110)].filter(Boolean).join(" · ").slice(0, 160);
    return { titulo: t.pushDiario.titulo, cuerpo: cuerpo || t.pushDiario.cuerpoMiembro, url: "/hoy", tag: "arcana-hoy" };
  }
  const hoy = cieloDeHoyDePerfil(perfil);
  if (!hoy) return null;
  const signo = signoPorId(hoy.cielo.luna.signo)?.nombre ?? hoy.cielo.luna.signo;
  return { titulo: t.pushDiario.titulo, cuerpo: plantilla(t.pushDiario.cuerpo, { signo, n: hoy.cielo.transitos.length }), url: "/hoy", tag: "arcana-hoy" };
}
