import { rutaLimpia } from "@/lib/embudo/visitas";

/** Páginas propias de la administración: abrirlas no cuenta como visita. */
const PROPIAS = /^\/(?:[a-z]{2}\/)?(admin|tablero)(\/|$)/;

/**
 * Ruta para el contador de páginas: sin parámetros y con los códigos cambiados por «:codigo» (una lectura, una
 * invitación o un regalo), para que la tabla no guarde enlaces privados. null = no se cuenta.
 */
export function rutaVista(valor: unknown): string | null {
  const limpia = rutaLimpia(valor);
  if (PROPIAS.test(limpia)) return null;
  return limpia
    .replace(/^(\/(?:[a-z]{2}\/)?(?:lecturas|r|c|regalo|correos|invitar|juego\/liga)\/)[^/]+/, "$1:codigo")
    .split("/")
    .map((s) => (/^[0-9a-f]{8}-[0-9a-f-]{8,}$/i.test(s) || (/^\w{16,}$/.test(s) && /\d/.test(s)) ? ":codigo" : s))
    .join("/");
}
