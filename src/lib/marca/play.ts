/**
 * Prueba cerrada de Google Play. El enlace es el de «Unirse desde la web» (Play Console → Pruebas → Prueba cerrada →
 * Verificadores). Solo funciona con los Gmail que estén en la lista de verificadores. Vacío = aún no se ha pegado aquí:
 * la página /probador dice que el enlace llega por correo.
 */
export const ENLACE_PRUEBA_PLAY = "https://play.google.com/apps/testing/com.miarcana.app";

/** Créditos de regalo para quien prueba la app de Android (se cargan solos la primera vez que la abre con su cuenta). */
export const CREDITOS_PROBADOR = 30;
export const MOTIVO_PROBADOR = "prueba_play";

export const FICHA_PLAY = "https://play.google.com/store/apps/details?id=com.miarcana.app";

/**
 * Enlace a la ficha pública de Google Play (en producción desde el 8 dic 2026) con la marca de por dónde llegó la persona.
 * Play Console la muestra en Informes de la ficha → Análisis de conversión, filtrando por origen y campaña UTM; con pocas
 * instalaciones las agrupa en «Otros».
 *  - fuente: la red o «miarcana.com»; medio: bio, web…; campana: el botón o la serie.
 */
export function enlacePlay(fuente: string, medio: string, campana: string) {
  const utm = new URLSearchParams({ utm_source: fuente, utm_medium: medio, utm_campaign: campana }).toString();
  return `${FICHA_PLAY}&${utm}&referrer=${encodeURIComponent(utm)}`;
}

/** Botones de la web que llevan a Google Play. El nombre queda en la medición (app_eventos.canal y la campaña UTM). */
export type BotonPlay = "app" | "lectura" | "franja" | "creditos" | "invitacion";
export const enlacePlayWeb = (boton: BotonPlay) => enlacePlay("miarcana.com", "web", boton);

/**
 * Países donde la app se puede instalar Y comprar: la ficha pública anuncia «Compras directas desde la app» (leída país
 * por país el 27 dic 2026), en código de Vercel (x-vercel-ip-country). Fuera de aquí no se manda a nadie a Play: dentro de
 * la app tampoco hay PayPal y la persona se quedaría sin cómo comprar.
 *
 * Faltan a propósito LB, TN, VE, YE, GT, DO y UY (la app se instala, pero la ficha no anuncia compras), LY y SD (igual) y SY (la
 * app no existe). Los demás países no se han leído. Para sumar uno: abrir
 * play.google.com/store/apps/details?id=com.miarcana.app&gl=XX y ver que diga «Compras directas desde la app».
 */
const PAISES_COMPRA_PLAY = new Set(
  "AE AR BH BO BR CA CL CO CR DE DZ EC EG ES FR GB ID IL IN IQ IT JO KW MA MX NL NO OM PA PE PK PY QA SA SE TR US".split(" "),
);

export function playVende(pais: string | null | undefined) {
  return Boolean(pais && PAISES_COMPRA_PLAY.has(pais.toUpperCase()));
}

/** ¿Vale la pena ofrecer «Comprar en Google Play» a esta visita? No en países sin compras ni en iPhone o iPad. */
export function ofrecerPlay(pais: string | null | undefined, userAgent: string | null | undefined) {
  return playVende(pais) && !/iPhone|iPad|iPod/i.test(userAgent ?? "");
}

/** ¿Se le ofrece instalar la app de Google Play? Solo en un Android y donde la app vende. */
export function instalarDesdePlay(pais: string | null | undefined, userAgent: string | null | undefined) {
  return playVende(pais) && esAndroid(userAgent);
}

/** Enlaces cortos para redes: miarcana.com/play/ig, /play/ig/amor-2027… La primera parte es la red; la segunda, la campaña. */
const REDES_PLAY: Record<string, string> = { ig: "instagram", fb: "facebook", yt: "youtube", tt: "tiktok", wa: "whatsapp", tg: "telegram", in: "linkedin", pi: "pinterest" };

export function canalPlay(partes: string[] | undefined) {
  const [red = "", pieza = ""] = (partes ?? []).map((p) => p.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32));
  const fuente = REDES_PLAY[red] ?? "enlace";
  const campana = pieza || "bio";
  return { fuente, campana, canal: `${fuente}:${campana}` };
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
