import type { Idioma } from "@/lib/i18n/idiomas";
import { LOCALE_INTL } from "@/lib/i18n/idiomas";
import { CICLOS, calcularBiorritmo } from "@/lib/biorritmo/calculo";
import { TEXTOS_BIORRITMO } from "@/lib/biorritmo/textos";
import { fechaDelComentario } from "./numero-vida-comentarios";
import { idiomaConversacion } from "./respuestas-fijas";
import { idiomaDePublicacion } from "./abjad-comentarios";

/**
 * Comentarios en un reel del biorritmo («اكتب تاريخ ميلادك» / «escribe tu fecha»): los tres ciclos de hoy se calculan
 * aquí con el mismo módulo que la calculadora de la página (nunca con el modelo) y la respuesta sale de los textos de
 * esa página, en el idioma del comentario. Nunca habla de salud.
 */

export function esPublicacionBiorritmo(texto: string) {
  return /الإيقاع الحيوي|إيقاعك الحيوي|ايقاع حيوي|bioritm|biorhythm|biyoritim|biorythme|bioritme|बायोरिदम/i.test(texto);
}

const ENLACE: Record<Idioma, (red: "instagram" | "facebook") => string> = {
  es: (r) => `Mira tus tres ondas y tu semana en el enlace ${r === "facebook" ? "de nuestro perfil" : "de la bio"} 🔮`,
  en: (r) => `See your three waves and your week in the link ${r === "facebook" ? "on our profile" : "in our bio"} 🔮`,
  pt: (r) => `Veja suas três ondas e sua semana no link ${r === "facebook" ? "do nosso perfil" : "da bio"} 🔮`,
  fr: (r) => `Vois tes trois vagues et ta semaine dans le lien ${r === "facebook" ? "de notre profil" : "de la bio"} 🔮`,
  tr: (r) => `Üç dalganı ve haftanı ${r === "facebook" ? "profilimizdeki" : "biyografideki"} bağlantıda gör 🔮`,
  ar: (r) => `شاهد موجاتك الثلاث وأسبوعك في الرابط ${r === "facebook" ? "الموجود في صفحتنا" : "الموجود في السيرة"} 🔮`,
  id: (r) => `Lihat tiga gelombangmu dan minggumu di tautan ${r === "facebook" ? "di profil kami" : "di bio"} 🔮`,
  hi: (r) => `अपनी तीनों लहरें और हफ़्ता ${r === "facebook" ? "हमारी प्रोफ़ाइल" : "बायो"} के लिंक में देखिए 🔮`,
};

/** Fecha de hoy (UTC) en AAAA-MM-DD. */
const hoyUTC = () => new Date().toISOString().slice(0, 10);

export function respuestaBiorritmo(comentario: string, textoPublicacion: string, red: "instagram" | "facebook", hoy = hoyUTC()): string | null {
  const fecha = fechaDelComentario(comentario);
  if (!fecha || fecha > hoy) return null;
  const conLetras = /\p{L}{2,}/u.test(comentario);
  const idioma: Idioma = /[؀-ۿ]/.test(comentario) ? "ar" : conLetras ? idiomaConversacion(comentario) : idiomaDePublicacion(textoPublicacion);
  const t = TEXTOS_BIORRITMO[idioma];
  const r = calcularBiorritmo(fecha, hoy);
  const lineas = CICLOS.map((c) => {
    const h = r.hoy[c.id];
    return `${t.ciclos[c.id].nombre} ⁦${h.valor > 0 ? "+" : ""}${h.valor}%⁩ (${t.estados[h.estado]})`;
  });
  // El consejo del ciclo que más se nota hoy (el más alto o el más bajo).
  const fuerte = CICLOS.reduce((a, c) => (Math.abs(r.hoy[c.id].valor) > Math.abs(r.hoy[a.id].valor) ? c : a));
  const e = r.hoy[fuerte.id].estado;
  const consejo = t.consejos[fuerte.id][e === "cambio" ? "cambio" : e === "alto" || e === "subiendo" ? "arriba" : "abajo"];
  const mejor = new Date(`${r.mejorDia.fecha}T12:00:00Z`).toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return `${lineas.join(" · ")}\n✨ ${consejo}\n${t.mejorDia}: ${mejor}. ${ENLACE[idioma](red)}`;
}
