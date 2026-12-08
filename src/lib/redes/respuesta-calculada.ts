import { esPublicacionAbjad, nombreDelComentario, respuestaNombreAbjad } from "./abjad-comentarios";
import { esPublicacionLetra, letraDelComentario, respuestaLetra } from "./letra-comentarios";
import { esPublicacionNumeroVida, respuestaNumeroVida } from "./numero-vida-comentarios";
import { esPublicacionBiorritmo, respuestaBiorritmo } from "./biorritmo-comentarios";
import { esPublicacionYildizname, respuestaYildizname } from "./yildizname-comentarios";
import { esPublicacionCartaNacimiento, respuestaCartaNacimiento } from "./nacimiento-comentarios";
import { esPublicacionTarotAnio, respuestaTarotAnio } from "./tarot-anio-comentarios";
import { esPublicacionCompatibilidad, respuestaCompatibilidad } from "./compatibilidad-comentarios";
import { esPublicacionAlineacion, respuestaAlineacion } from "./alineacion-comentarios";
import { esPublicacionVelitas, respuestaVelitas } from "./velitas-comentarios";
import { esPublicacionQueCarta, respuestaQueCarta } from "./que-carta-comentarios";
import { esPublicacionElige, respuestaElige } from "./elige-carta-comentarios";
import { esPublicacionTresTradiciones, respuestaTresTradiciones } from "./tres-tradiciones-comentarios";

/**
 * Respuesta con la cuenta hecha (abjad, número de vida, carta de nacimiento, tarot del año, inicial…) para un comentario,
 * según el texto de la publicación. Sin el modelo: tablas fijas. La usan las respuestas automáticas de Instagram y
 * Facebook y el panel de TikTok (/admin/tiktok), donde la respuesta se copia y se pega a mano.
 *
 * `plantilla` dice dónde está el enlace: "instagram" → «en la bio» (sirve también para TikTok), "facebook" → «en nuestra página».
 * Devuelve null si el comentario no trae lo que la publicación pide (o la publicación no es de un juego con cuenta).
 */
export function respuestaCalculada(comentario: string, publicacion: string, plantilla: "instagram" | "facebook"): string | null {
  // «La alineación» (escribe tu signo → sus planetas de 2027) va antes que el tarot de 2027, que también busca «2027».
  // El tarot de 2027 va antes que la carta de nacimiento: su texto pide la fecha de nacimiento y podría parecerse.
  // El Yıldızname va antes que el abjad porque su texto también habla de ebced y حساب الجمل.
  // Velitas (signo → color de vela e intención): su texto también puede nombrar 2027.
  // «¿Qué carta del tarot eres?» (6 respuestas A–D → la carta del test de la web) va primero: su texto trae letras
  // sueltas y palabras que otros juegos también buscan.
  // «Elige una carta» (1, 2 o 3 → la carta de esa edición) primero: su título puede nombrar 2027 o el amor.
  if (esPublicacionElige(publicacion)) return respuestaElige(comentario, publicacion, plantilla);
  if (esPublicacionQueCarta(publicacion)) return respuestaQueCarta(comentario, publicacion, plantilla);
  // «Tu fecha en 3 tradiciones» (fecha → signo occidental, védico y animal chino) antes de los juegos de fecha.
  if (esPublicacionTresTradiciones(publicacion)) return respuestaTresTradiciones(comentario, publicacion, plantilla);
  if (esPublicacionVelitas(publicacion)) return respuestaVelitas(comentario, plantilla);
  if (esPublicacionAlineacion(publicacion)) return respuestaAlineacion(comentario, publicacion, plantilla);
  if (esPublicacionTarotAnio(publicacion)) return respuestaTarotAnio(comentario, publicacion, plantilla);
  if (esPublicacionYildizname(publicacion)) return respuestaYildizname(comentario, publicacion, plantilla);
  if (esPublicacionCompatibilidad(publicacion)) return respuestaCompatibilidad(comentario, publicacion, plantilla);
  if (esPublicacionCartaNacimiento(publicacion)) return respuestaCartaNacimiento(comentario, publicacion, plantilla);
  if (esPublicacionBiorritmo(publicacion)) return respuestaBiorritmo(comentario, publicacion, plantilla);
  if (esPublicacionNumeroVida(publicacion)) return respuestaNumeroVida(comentario, publicacion, plantilla);
  // Un comentario de una sola letra es el juego de la inicial, aunque no se haya podido leer el texto de la publicación
  // (Instagram a veces lo devuelve vacío en los primeros minutos): una letra suelta no tiene otra lectura.
  if (letraDelComentario(comentario)) {
    if (!esPublicacionLetra(publicacion)) console.info(`[redes letra] letra sin texto de la publicación reconocido (${publicacion.length} caracteres)`);
    return respuestaLetra(comentario, publicacion);
  }
  if (nombreDelComentario(comentario) && esPublicacionAbjad(publicacion)) return respuestaNombreAbjad(comentario, publicacion, plantilla);
  return null;
}

/**
 * ¿La publicación es un juego del NOMBRE (abjad, inicial, pareja, Yıldızname)? A quien comenta en esos se le puede mandar
 * por privado el enlace a la lectura completa de su nombre. En los juegos de fecha o de signo ese enlace no corresponde.
 */
export function esJuegoDeNombre(comentario: string, publicacion: string) {
  if (esPublicacionElige(publicacion) || esPublicacionQueCarta(publicacion) || esPublicacionTresTradiciones(publicacion) || esPublicacionVelitas(publicacion) || esPublicacionAlineacion(publicacion) || esPublicacionTarotAnio(publicacion)) return false;
  if (esPublicacionCartaNacimiento(publicacion) || esPublicacionBiorritmo(publicacion) || esPublicacionNumeroVida(publicacion)) return false;
  return esPublicacionYildizname(publicacion) || esPublicacionCompatibilidad(publicacion) || Boolean(letraDelComentario(comentario)) || esPublicacionAbjad(publicacion);
}
