import type { Idioma } from "@/lib/i18n/idiomas";

/**
 * Cierre de las respuestas públicas de Sibila en comentarios de Facebook e Instagram: el grupo de Facebook de cada
 * idioma y la app en Google Play. Solo en comentarios (nunca en mensajes directos: repetido en todas partes, Meta lo
 * toma como spam).
 * - Instagram: el enlace va en texto (Instagram no lo hace clicable, pero se puede copiar).
 * - Facebook: sin enlaces (Facebook limita los enlaces en comentarios de la página): el grupo va por su nombre y la
 *   app, «busca Arcana tarot en Google Play». Si falta el nombre del grupo, va solo la app.
 */
interface Grupo {
  url: string | null;
  nombre: string | null;
}

const GRUPOS: Partial<Record<Idioma, Grupo>> = {
  es: { url: "facebook.com/groups/881840954952633", nombre: "Carta Astral y Tarot en Español · Arcana" },
  ar: { url: "facebook.com/groups/1343785957809374", nombre: null },
  // Grupo turco de Arcana (dic 2026): el enlace aún no se conoce, va por su nombre.
  tr: { url: null, nombre: "Ücretsiz Tarot, Kahve Falı ve Doğum Haritası" },
  // El enlace del grupo de India aún no se conoce (no sale en el buscador): mientras tanto, por su nombre.
  hi: { url: null, nombre: "मुफ्त कुंडली, अंक ज्योतिष और टैरो · Mi Arcana India" },
};

const TEXTOS: Partial<Record<Idioma, { grupoEnlace: string; grupoNombre: string; app: string }>> = {
  es: {
    grupoEnlace: "🔮 Únete a nuestro grupo y recibe lecturas gratis cada semana: {url}",
    grupoNombre: "🔮 Únete a nuestro grupo de Facebook «{nombre}» y recibe lecturas gratis cada semana.",
    app: "📲 La app de Arcana ya está en Google Play: busca «Arcana tarot».",
  },
  ar: {
    grupoEnlace: "🔮 مجموعتنا فيها قراءات مجانية كل يوم: {url}",
    grupoNombre: "🔮 مجموعتنا على فيسبوك «{nombre}» فيها قراءات مجانية كل يوم.",
    app: "📲 تطبيق أركانا متوفر الآن على Google Play: «Arcana tarot».",
  },
  tr: {
    grupoEnlace: "🔮 Grubumuza katıl, her hafta ücretsiz fal ve okumalar: {url}",
    grupoNombre: "🔮 Facebook grubumuz «{nombre}» içinde her hafta ücretsiz fal ve okumalar var.",
    app: "📲 Arcana uygulaması artık Google Play'de: «Arcana tarot» diye ara.",
  },
  hi: {
    grupoEnlace: "🔮 हमारे ग्रुप से जुड़ें और मुफ़्त रीडिंग पाएँ: {url}",
    grupoNombre: "🔮 हमारे फ़ेसबुक ग्रुप «{nombre}» से जुड़ें और मुफ़्त रीडिंग पाएँ।",
    app: "📲 Arcana ऐप अब Google Play पर: «Arcana tarot» खोजें।",
  },
};

/** Comentarios de crítica religiosa: la respuesta es una frase de respeto y no lleva invitaciones. */
const CRITICA = /\b(haram|shirk|pecado|g[uü]nah|brujer[ií]a)\b|حرام|شرك|पाप/i;

export function cierreComentario(red: "facebook" | "instagram", idioma: Idioma, comentario: string): string {
  const t = TEXTOS[idioma];
  const g = GRUPOS[idioma];
  if (!t || !g || CRITICA.test(comentario)) return "";
  const grupo =
    red === "instagram"
      ? g.url ? t.grupoEnlace.replace("{url}", g.url) : g.nombre ? t.grupoNombre.replace("{nombre}", g.nombre) : ""
      : g.nombre ? t.grupoNombre.replace("{nombre}", g.nombre) : "";
  return [grupo, t.app].filter(Boolean).join("\n");
}
