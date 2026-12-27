/**
 * Prueba cerrada de Google Play. El enlace es el de «Unirse desde la web» (Play Console → Pruebas → Prueba cerrada →
 * Verificadores). Solo funciona con los Gmail que estén en la lista de verificadores. Vacío = aún no se ha pegado aquí:
 * la página /probador dice que el enlace llega por correo.
 */
export const ENLACE_PRUEBA_PLAY = "https://play.google.com/apps/testing/com.miarcana.app";

/** Créditos de regalo para quien prueba la app de Android (se cargan solos la primera vez que la abre con su cuenta). */
export const CREDITOS_PROBADOR = 30;
export const MOTIVO_PROBADOR = "prueba_play";

/**
 * Ficha pública de la app en Google Play (acceso a producción desde el 8 dic 2026). El referrer deja ver en Play Console
 * cuántas instalaciones llegan desde la web.
 */
export const ENLACE_TIENDA_PLAY =
  "https://play.google.com/store/apps/details?id=com.miarcana.app&referrer=utm_source%3Dmiarcana.com%26utm_medium%3Dweb%26utm_campaign%3Dapp";

/**
 * Países árabes (código de Vercel, x-vercel-ip-country). Desde aquí llega mucho público por Instagram y PayPal no funciona
 * o funciona a medias en varios (Irak, Siria…): en Android se les ofrece primero la app de Google Play, que cobra con los
 * medios de cada país (saldo del celular, tarjetas locales). Para sumar otro país basta con añadir su código.
 */
export const PAISES_PLAY_PRIMERO: readonly string[] = [
  "AE", "BH", "DZ", "EG", "IQ", "JO", "KW", "LB", "MA", "MR", "OM", "PS", "QA", "SA", "TN",
];

/**
 * Países donde la app de Google Play no sirve para pagar (ficha pública revisada el 27 dic 2026): en Siria la app no
 * está disponible, y en Yemen, Libia y Sudán se instala pero la ficha no anuncia compras dentro de la app. Allí no se
 * manda a nadie a Play, porque dentro de la app tampoco hay PayPal. Si en Play Console se activan los productos para
 * alguno, basta con quitarlo de aquí (y sumarlo arriba si conviene).
 */
export const PAISES_SIN_COMPRA_PLAY: readonly string[] = ["LY", "SD", "SY", "YE"];

/** ¿Vale la pena ofrecer «Comprar en Google Play» a esta visita? No en países sin compras ni en iPhone o iPad. */
export function ofrecerPlay(pais: string | null | undefined, userAgent: string | null | undefined) {
  if (!pais || PAISES_SIN_COMPRA_PLAY.includes(pais.toUpperCase())) return false;
  return !/iPhone|iPad|iPod/i.test(userAgent ?? "");
}

export function playPrimero(pais: string | null | undefined) {
  return Boolean(pais && PAISES_PLAY_PRIMERO.includes(pais.toUpperCase()));
}

/**
 * País de la visita (Vercel). En las vistas previas (VERCEL_ENV distinto de production) se puede simular otro país con
 * ?pais=IQ para probar; en producción ese parámetro se ignora.
 */
export function paisVisita(cabecera: string | null | undefined, simulado?: string | null) {
  if (simulado && process.env.VERCEL_ENV !== "production" && /^[A-Za-z]{2}$/.test(simulado)) return simulado.toUpperCase();
  return cabecera ?? null;
}

export function esAndroid(userAgent: string | null | undefined) {
  return /Android/i.test(userAgent ?? "");
}
