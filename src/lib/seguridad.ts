/**
 * Utilidades de seguridad compartidas (sin dependencias de servidor).
 */

/**
 * Devuelve una ruta interna segura para redirigir después del login.
 * Rechaza URLs absolutas, "//evil", "/\\evil" (el navegador lo trata como //)
 * y cualquier cosa que no resuelva al mismo origen.
 */
/** Cabecera interna (la pone el proxy) con la dirección que pidió la persona, para volver a ella tras entrar. */
/**
 * Cookie que recuerda que en este navegador ya hubo una sesión. Sin ella, quien llega a una página que pide cuenta
 * (p. ej. /ar/abjad desde Instagram) va a /registro, que es lo que necesita alguien nuevo, y no a /entrar.
 */
export const COOKIE_YA_ENTRO = "arcana_ya_entro";

/** Destino para quien no tiene sesión: /registro si en este navegador nunca hubo una, /entrar si sí. */
export function rutaSinSesion(yaEntro: boolean) {
  return yaEntro ? "/entrar" : "/registro";
}

export const CABECERA_RUTA = "x-arcana-ruta";

export function rutaInterna(valor: string | null | undefined, porDefecto = "/inicio") {
  const s = String(valor ?? "").trim();
  if (!/^\/(?![/\\])/.test(s)) return porDefecto;
  try {
    const u = new URL(s, "http://arcana.local");
    if (u.origin !== "http://arcana.local") return porDefecto;
    const ruta = u.pathname + u.search + u.hash;
    // Tras normalizar ("/..//evil.com" → "//evil.com") vuelve a comprobarse.
    return /^\/(?![/\\])/.test(ruta) ? ruta : porDefecto;
  } catch {
    return porDefecto;
  }
}

/**
 * Texto escrito por la persona que entra en un prompt: se limpia de saltos de
 * línea, encabezados Markdown, etiquetas y bloques de código, y se delimita
 * para que el modelo lo trate como dato y no como instrucción.
 */
export function datoDeUsuario(texto: unknown, max = 400) {
  const limpio = String(texto ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/[<>`]/g, "")
    .replace(/#{2,}/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
  return limpio ? `«${limpio}»` : "";
}

/** ¿Es una zona horaria IANA que el motor reconoce? (la carta del día depende de ella) */
export function zonaHorariaValida(zona: unknown): zona is string {
  if (typeof zona !== "string" || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(zona)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

/** Comprueba por bytes mágicos que un archivo es JPEG, PNG o WebP. */
export function tipoImagenReal(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  return null;
}
