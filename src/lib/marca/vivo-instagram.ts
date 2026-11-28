/**
 * Próximo vivo de Instagram en árabe (mercado de Instagram). Mientras falte una semana o menos, las respuestas
 * automáticas a los comentarios de nombre, letra y Yıldızname en árabe invitan a ese vivo; durante el vivo, a entrar ya.
 * Para el siguiente vivo, basta con cambiar la fecha (en UTC).
 */
export const PROXIMO_VIVO_IG = {
  /** Jueves 3 de diciembre de 2026, 9:00 p. m. de Arabia Saudita = 1:00 p. m. de Colombia. */
  inicio: "2026-12-03T18:00:00Z",
  /** Cuánto dura, para decir «ahora mismo» durante el vivo. */
  horas: 2,
};

export function invitacionVivoInstagram(ahora = Date.now()): string | null {
  const inicio = Date.parse(PROXIMO_VIVO_IG.inicio);
  const fin = inicio + PROXIMO_VIVO_IG.horas * 3_600_000;
  if (ahora >= inicio && ahora < fin) return "🔴 سيبيلا مباشرة الآن على إنستغرام: ادخل إلى حسابنا واكتب اسمك، وتقرؤه لك بصوتها 🌙";
  if (ahora < inicio && inicio - ahora <= 7 * 86_400_000) return "🔴 وسيبيلا تقرأ الأسماء بصوتها مباشرة على إنستغرام ليلة الخميس، ٩ مساءً بتوقيت السعودية 🌙";
  return null;
}
