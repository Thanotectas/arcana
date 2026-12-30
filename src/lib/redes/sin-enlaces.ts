/**
 * Facebook limita los enlaces en publicaciones y comentarios orgánicos de la
 * página (2 al mes sin Meta One, desde nov 2026). Todo lo que Arcana publica o
 * comenta en Facebook pasa por aquí: las direcciones se dicen en palabras
 * («miarcana punto com») y Facebook no las cuenta como enlace. Los mensajes
 * directos (Messenger) y las demás redes no cambian.
 * La dirección se dice en el idioma de la publicación («miarcana دوت كوم/ar/tarot», «miarcana nokta com/tr»), se
 * conserva la ruta fuera del español y se quita lo que va después de «?» (códigos de seguimiento): pegado al texto
 * no sirve y se ve mal.
 */
type IdiomaDireccion = "es" | "en" | "ar" | "hi" | "tr";
const DICHA: Record<IdiomaDireccion, string> = {
  es: "miarcana punto com",
  en: "miarcana dot com",
  ar: "miarcana دوت كوم",
  hi: "miarcana डॉट कॉम",
  tr: "miarcana nokta com",
};
const GRUPO: Record<IdiomaDireccion, string> = {
  es: "nuestro grupo de Facebook «Carta Astral y Tarot en Español · Arcana»",
  en: "our Facebook group",
  ar: "مجموعتنا على فيسبوك",
  hi: "हमारा फ़ेसबुक ग्रुप",
  tr: "Facebook grubumuz",
};
const IDIOMAS_RUTA = new Set(["en", "ar", "hi", "tr"]);

/** Idioma del texto por su escritura: árabe, devanagari, letras turcas; si no, español. */
function idiomaDelTexto(texto: string): IdiomaDireccion {
  if (/[\u0600-\u06FF]/.test(texto)) return "ar";
  if (/[\u0900-\u097F]/.test(texto)) return "hi";
  if (/[ğĞışŞİ]/.test(texto)) return "tr";
  return "es";
}
const SECCIONES: Record<string, string> = {
  huevo: "Limpia con huevo",
  "carta-astral": "Carta astral",
  sinastria: "Sinastría",
  compatibilidad: "Compatibilidad",
  horoscopo: "Horóscopo",
  luna: "Calendario lunar",
  rituales: "Rituales",
  velas: "Velas",
  tarot: "Tarot",
  numerologia: "Numerología",
  "matriz-del-destino": "Matriz del destino",
  creditos: "Créditos",
  vivo: "En vivo",
  pendulo: "Péndulo",
  chocolate: "Chocolate",
  cafe: "Café",
};
/** Enlaces cortos que solo marcan el origen (miarcana.com/fb/huevo → huevo). */
const ORIGENES = new Set(["fb", "ig", "yt", "tt", "wa", "tg", "r", "c"]);

/** `idioma`: el de la página donde sale (si se sabe); si no, el de la ruta (/ar/…) o el de la escritura del texto. */
export function sinEnlaces(texto: string, idioma?: string): string {
  const delTexto = idiomaDelTexto(texto);
  return texto
    .replace(/(?:https?:\/\/)?(?:www\.)?miarcana\.com((?:\/[\w\-#]*)*)(?:\?[^\s)»"']*)?/gi, (_, ruta: string) => {
      const partes = (ruta ?? "").split(/[/#]/).filter(Boolean);
      while (partes.length && ORIGENES.has(partes[0].toLowerCase())) partes.shift();
      const prefijo = partes[0]?.toLowerCase();
      const deRuta = prefijo && IDIOMAS_RUTA.has(prefijo) ? (prefijo as IdiomaDireccion) : undefined;
      const lengua: IdiomaDireccion = idioma && idioma in DICHA ? (idioma as IdiomaDireccion) : (deRuta ?? delTexto);
      if (deRuta) partes.shift();
      const seccion = partes[0]?.toLowerCase();
      if (seccion === "grupo") return GRUPO[lengua];
      if (lengua === "es") {
        const nombre = seccion ? SECCIONES[seccion] : undefined;
        return nombre ? `miarcana punto com (sección ${nombre})` : "miarcana punto com";
      }
      // Fuera del español, la ruta tal cual (con su idioma), como la carta del día: no es un enlace para Facebook.
      const resto = partes.filter((x) => !ORIGENES.has(x.toLowerCase())).map((x) => x.toLowerCase()).join("/");
      return `${DICHA[lengua]}/${lengua}${resto ? `/${resto}` : ""}`;
    })
    .replace(/(?:https?:\/\/)?t\.me\/(\w+)/gi, "Telegram (@$1)")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([.,;:!?)])/g, "$1");
}
