import { signoDelComentario } from "./alineacion-comentarios";

/**
 * Reel 93 «Tu vela según tu signo» (velitas, 7 de diciembre, en español): quien comenta su signo recibe su color de vela
 * y la intención para encenderla. Los colores e intenciones son los del reel (marketing/videos/93-velitas/datos.js).
 * Sin enfoque religioso y sin promesas: es una intención, no un resultado. Sin el modelo: tabla fija.
 */
const VELAS: Record<string, { simbolo: string; nombre: string; vela: string; intencion: string; pide: string }> = {
  aries: { simbolo: "♈", nombre: "Aries", vela: "roja 🔴", intencion: "valentía", pide: "empezar eso que vienes posponiendo" },
  tauro: { simbolo: "♉", nombre: "Tauro", vela: "verde 🟢", intencion: "prosperidad", pide: "que tu esfuerzo dé frutos" },
  geminis: { simbolo: "♊", nombre: "Géminis", vela: "amarilla 🟡", intencion: "claridad", pide: "ideas claras y buenas noticias" },
  cancer: { simbolo: "♋", nombre: "Cáncer", vela: "blanca ⚪", intencion: "paz en casa", pide: "calma, abrazos y tu gente cerca" },
  leo: { simbolo: "♌", nombre: "Leo", vela: "dorada 🌟", intencion: "confianza", pide: "volver a creer en tu propio brillo" },
  virgo: { simbolo: "♍", nombre: "Virgo", vela: "azul claro 🩵", intencion: "calma", pide: "soltar lo que no depende de ti" },
  libra: { simbolo: "♎", nombre: "Libra", vela: "rosada 🩷", intencion: "amor", pide: "que llegue, o que se quede, en equilibrio" },
  escorpio: { simbolo: "♏", nombre: "Escorpio", vela: "morada 🟣", intencion: "renacer", pide: "cerrar un ciclo y empezar más fuerte" },
  sagitario: { simbolo: "♐", nombre: "Sagitario", vela: "naranja 🟠", intencion: "aventura", pide: "que 2027 te lleve a lugares nuevos" },
  capricornio: { simbolo: "♑", nombre: "Capricornio", vela: "café 🤎", intencion: "metas firmes", pide: "construir paso a paso lo que sueñas" },
  acuario: { simbolo: "♒", nombre: "Acuario", vela: "turquesa 🩵", intencion: "libertad", pide: "atreverte a ser tú, sin pedir permiso" },
  piscis: { simbolo: "♓", nombre: "Piscis", vela: "lila 💜", intencion: "intuición", pide: "confiar en tu voz interior" },
};

function normalizar(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** El texto del reel habla de velitas (o de la vela) y del signo. */
export function esPublicacionVelitas(texto: string) {
  const t = normalizar(texto);
  return /velit|\bvelas?\b/.test(t) && /signo/.test(t);
}

/** «♈ Aries: tu vela es roja 🔴. Su intención: valentía. Enciéndela pidiendo …» + invitación. null si no nombra un signo. */
export function respuestaVelitas(comentario: string, red: "instagram" | "facebook"): string | null {
  const id = signoDelComentario(comentario);
  if (!id) return null;
  const v = VELAS[id];
  return `${v.simbolo} ${v.nombre}: tu vela es ${v.vela}. Su intención: ${v.intencion}. Enciéndela esta noche pidiendo ${v.pide}. ✨ Tu 2027 mes a mes, en tu revolución solar: enlace ${red === "facebook" ? "de nuestro perfil" : "en la bio"} 🔮`;
}
