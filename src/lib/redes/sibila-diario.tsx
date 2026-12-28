import "server-only";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { simboloDataUri } from "@/lib/marca/simbolo";
import { textoPango } from "@/lib/marca/texto-pango";
import { SIGNOS } from "@/lib/zodiaco";
import { ALTO, ANCHO, ejecutar, png, rutaFfmpeg } from "./reel";
import { EDICIONES_DIARIAS } from "./elige-ediciones-diarias";
import type { EdicionElige } from "./elige-carta-comentarios";
import { urlVideo } from "@/lib/videos";

/**
 * Dos videos diarios de Sibila, hechos solos cada mañana (cron /api/cron/sibila-diario) en es, ar, hi, tr y en:
 * - «Tu signo hoy»: los 12 signos con el consejo del horóscopo del día (el mismo de miarcana.com/horoscopo), sobre una
 *   escena de Sibila. Es el formato que más alcance y guardados trae («2027 por signo»), y cada día es distinto.
 * - «Elige una carta con Sibila»: tres cartas boca abajo y «comenta 1, 2 o 3»; la respuesta automática revela la carta
 *   (elige-carta-comentarios.ts) e invita a la página. Una edición nueva por día, en rueda (elige-ediciones-diarias.ts).
 * Las escenas vienen del bucket «videos» de Supabase (sibila-escenas/; en local, public/videos/sibila-escenas, 720×1280, 12 s, sin audio; las arma
 * marketing/videos/96-sibila-diario/escenas.sh) y se bajan por URL: no entran en la función. Los textos van debajo de
 * la cara, nunca encima. Sin voz (no gasta créditos de ElevenLabs): música de la marca.
 */
export const IDIOMAS_DIARIO = ["es", "ar", "hi", "tr", "en"] as const;
export type IdiomaDiario = (typeof IDIOMAS_DIARIO)[number];

const SITIO = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://miarcana.com").replace(/\/$/, "");
const ESCENAS_SIGNOS = ["mapa-cielo", "signos", "estrellas", "velo-oro", "perfil", "mirada"];
const ESCENAS_ELIGE = ["mesa-manana", "cartas-colgadas", "vela-cartas", "diosa-noche", "jardin-noche", "velas-agua", "almanaque"];
export const FPS = 24;
export const ORO = "#f1d99a";
export const LILA = "#b7a5ff";
export const BLANCO = "#ece6f7";

/** Día del año (UTC) de una fecha AAAA-MM-DD: elige escena y edición sin repetir hasta dar la vuelta. */
function diaDelAnio(fecha: string) {
  const d = new Date(`${fecha}T12:00:00Z`);
  return Math.floor((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000);
}
export function escenaSignos(fecha: string) {
  return ESCENAS_SIGNOS[diaDelAnio(fecha) % ESCENAS_SIGNOS.length];
}
export function escenaElige(fecha: string) {
  return ESCENAS_ELIGE[diaDelAnio(fecha) % ESCENAS_ELIGE.length];
}
export function edicionDelDia(fecha: string): EdicionElige {
  // Días seguidos dan ediciones seguidas: no se repite ninguna en 12 días.
  const n = Math.floor(new Date(`${fecha}T12:00:00Z`).getTime() / 86_400_000);
  return EDICIONES_DIARIAS[n % EDICIONES_DIARIAS.length];
}

/** Nombres de los signos (en el orden de SIGNOS). */
const NOMBRES_SIGNO: Record<IdiomaDiario, string[]> = {
  es: SIGNOS.map((s) => s.nombre),
  en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
  tr: ["Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık"],
  ar: ["الحمل", "الثور", "الجوزاء", "السرطان", "الأسد", "العذراء", "الميزان", "العقرب", "القوس", "الجدي", "الدلو", "الحوت"],
  hi: ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"],
};

const LOCALE: Record<IdiomaDiario, string> = { es: "es-CO", en: "en-US", tr: "tr-TR", ar: "ar-u-nu-latn", hi: "hi-IN" };
export function fechaLarga(fecha: string, idioma: IdiomaDiario) {
  return new Date(`${fecha}T12:00:00Z`).toLocaleDateString(LOCALE[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

/** Ruta de la página en el idioma (el proxy sirve /ar/horoscopo, /tr/tarot…). */
export function rutaIdioma(idioma: IdiomaDiario, ruta: string) {
  return idioma === "es" ? ruta : `/${idioma}${ruta}`;
}

const UI: Record<IdiomaDiario, {
  signos: { etiqueta: string; gancho: string; gancho2: string; cta1: string; cta2: string; pie: string };
  elige: { etiqueta: string; gancho2: string; cta1: string; cta2: string; pie: string };
}> = {
  es: {
    signos: { etiqueta: "TU SIGNO HOY", gancho: "¿Qué te dice el cielo hoy?", gancho2: "Busca tu signo y guarda este video", cta1: "Tu horóscopo completo de hoy", cta2: "Amor · Trabajo · Bienestar", pie: "Gratis, cada día, con Sibila" },
    elige: { etiqueta: "ELIGE UNA CARTA", gancho2: "Respira, mira las tres cartas y elige con el corazón", cta1: "Comenta 1, 2 o 3", cta2: "y Sibila te revela tu carta", pie: "Tu lectura completa en" },
  },
  en: {
    signos: { etiqueta: "YOUR SIGN TODAY", gancho: "What does the sky say today?", gancho2: "Find your sign and save this video", cta1: "Your full horoscope for today", cta2: "Love · Work · Wellbeing", pie: "Free, every day, with Sibila" },
    elige: { etiqueta: "PICK A CARD", gancho2: "Breathe, look at the three cards and choose with your heart", cta1: "Comment 1, 2 or 3", cta2: "and Sibila reveals your card", pie: "Your full reading at" },
  },
  tr: {
    signos: { etiqueta: "BUGÜN BURCUN", gancho: "Gökyüzü bugün ne diyor?", gancho2: "Burcunu bul ve bu videoyu kaydet", cta1: "Bugünkü burç yorumunun tamamı", cta2: "Aşk · İş · Huzur", pie: "Her gün ücretsiz, Sibila ile" },
    elige: { etiqueta: "BİR KART SEÇ", gancho2: "Nefes al, üç karta bak ve kalbinle seç", cta1: "1, 2 ya da 3 yaz", cta2: "Sibila kartını açıklasın", pie: "Tam okuman burada:" },
  },
  ar: {
    signos: { etiqueta: "برجك اليوم", gancho: "ماذا تقول لك السماء اليوم؟", gancho2: "ابحث عن برجك واحفظ هذا الفيديو", cta1: "برجك الكامل لهذا اليوم", cta2: "الحب · العمل · الراحة", pie: "مجانًا كل يوم مع سيبيلا" },
    elige: { etiqueta: "اختر ورقة", gancho2: "تنفّس، انظر إلى الأوراق الثلاث واختر بقلبك", cta1: "اكتب ١ أو ٢ أو ٣", cta2: "وستكشف لك سيبيلا ورقتك", pie: "قراءتك الكاملة على" },
  },
  hi: {
    signos: { etiqueta: "आज आपकी राशि", gancho: "आज आसमान क्या कहता है?", gancho2: "अपनी राशि खोजिए और यह वीडियो सेव कीजिए", cta1: "आज का पूरा राशिफल", cta2: "प्यार · काम · सेहत", pie: "हर दिन मुफ़्त, सिबिला के साथ" },
    elige: { etiqueta: "एक कार्ड चुनें", gancho2: "साँस लीजिए, तीनों कार्ड देखिए और दिल से चुनिए", cta1: "कमेंट करें 1, 2 या 3", cta2: "सिबिला बताएगी आपका कार्ड", pie: "आपकी पूरी रीडिंग यहाँ:" },
  },
};

/**
 * El consejo del día de un horóscopo (la última línea, «Consejo del día: …», sin la etiqueta ni la firma),
 * recortado a ~110 caracteres sin cortar palabras.
 */
export function consejoDelHoroscopo(texto: string, max = 110) {
  const lineas = texto
    .split("\n")
    .map((l) => l.replace(/[*_#>]/g, "").trim())
    .filter((l) => l && !/^[—–-]?\s*(Sibila|سيبيلا|सिबिला)\.?$/u.test(l));
  let consejo = lineas[lineas.length - 1] ?? "";
  const dos = consejo.indexOf(":") >= 0 ? consejo.indexOf(":") : consejo.indexOf("：");
  if (dos > 0 && dos < 30) consejo = consejo.slice(dos + 1).trim();
  if ([...consejo].length <= max) return consejo;
  const corto = [...consejo].slice(0, max).join("");
  const fin = Math.max(corto.lastIndexOf(". "), corto.lastIndexOf("، "), corto.lastIndexOf("। "));
  if (fin > max * 0.55) return corto.slice(0, fin + 1).trim();
  return `${corto.slice(0, corto.lastIndexOf(" ")).replace(/[,;:،]$/, "")}…`;
}

/**
 * ¿Sirve el consejo para el video? Algunos horóscopos guardados salen cortados (sin la última línea) o con el consejo
 * en otro idioma: entonces no se usa y se pide uno corto aparte (sibila-diario-cron.ts).
 */
export function consejoValido(consejo: string, idioma: IdiomaDiario, texto: string) {
  if ([...consejo].length < 20) return false;
  // El consejo sale de una línea con etiqueta («Consejo del día:», «نصيحة اليوم:»…); sin ella, el texto está cortado.
  const ultima = texto.trim().split("\n").filter((l) => l.trim()).pop() ?? "";
  const etiqueta = ultima.replace(/[*_#]/g, "").trim();
  const dos = etiqueta.search(/[:：]/);
  if (dos < 0 || dos > 30) return false;
  const arabe = /[\u0600-\u06FF]/.test(consejo);
  const devanagari = /[\u0900-\u097F]/.test(consejo);
  if (idioma === "ar") return arabe;
  if (idioma === "hi") return devanagari;
  return !arabe && !devanagari;
}

/** Primera letra en mayúscula (el consejo viene después de «Consejo del día:»). */
export function mayuscula(t: string, idioma: IdiomaDiario) {
  return t ? t.charAt(0).toLocaleUpperCase(LOCALE[idioma]) + t.slice(1) : t;
}

const rtl = (i: IdiomaDiario) => i === "ar";
const complejo = (i: IdiomaDiario) => i === "ar" || i === "hi";

/** Un texto: <span> con las fuentes de la marca, o imagen de Pango en árabe o hindi. */
export async function bloque(idioma: IdiomaDiario, texto: string, e: { size: number; color: string; display?: boolean; ancho?: number; extra?: React.CSSProperties }) {
  if (complejo(idioma)) {
    const img = await textoPango(texto, Math.round(e.size * (e.display ? 0.95 : 1.1) * (idioma === "hi" ? 0.9 : 1)), e.color, e.ancho ?? 880, idioma === "hi" ? "hi" : "ar");
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image
    return <img src={img.uri} width={img.ancho} height={img.alto} alt="" style={e.extra} />;
  }
  return (
    <span style={{ ...(e.display ? { fontFamily: "Cormorant" } : {}), fontSize: e.size, color: e.color, textAlign: "center", lineHeight: e.display ? 1.05 : 1.35, maxWidth: e.ancho ?? 880, ...e.extra }}>
      {texto}
    </span>
  );
}

/** Logo, etiqueta y fecha arriba, pequeños, sobre una franja oscura que no tapa la cara. */
export async function cabecera(idioma: IdiomaDiario, etiqueta: string, sub: string) {
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 70 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
        <img src={simboloDataUri()} width={68} height={68} alt="" />
        <span style={{ fontFamily: "Cormorant", fontSize: 58, color: ORO }}>Arcana</span>
      </div>
      {complejo(idioma) ? await bloque(idioma, etiqueta, { size: 42, color: LILA, extra: { marginTop: 14 } }) : <span style={{ marginTop: 14, fontSize: 34, letterSpacing: 7, color: LILA }}>{etiqueta}</span>}
      {await bloque(idioma, sub, { size: 36, color: BLANCO, extra: { marginTop: 6 } })}
    </div>,
  );
}

/** Panel inferior oscuro (y ≥ 1000): ahí va todo el texto, debajo de la cara de Sibila. */
export function panel(hijos: React.ReactNode[], alto = 760, borde = 0.3) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 130 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 980, minHeight: Math.min(alto, 300), padding: "34px 40px", borderRadius: 40, background: "rgba(11,7,22,0.78)", border: `2px solid rgba(241,217,154,${borde})` }}>
        {/* Satori pone en fila lo que viene en un fragmento: los hijos llegan como lista. */}
        {hijos.filter(Boolean).map((h, i) => <div key={i} style={{ display: "flex", justifyContent: "center", width: "100%" }}>{h}</div>)}
      </div>
    </div>
  );
}

/** Degradado oscuro arriba y abajo para que se lea el texto sobre la escena. */
export function degradado() {
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(180deg, rgba(11,7,22,0.75) 0%, rgba(11,7,22,0) 20%, rgba(11,7,22,0) 46%, rgba(11,7,22,0.55) 62%, rgba(11,7,22,0.9) 100%)" }} />,
  );
}

async function monedaSigno(id: string, lado: number) {
  const b = await sharp(await readFile(join(process.cwd(), "public", "signos", `${id}.webp`))).resize(lado, lado).png().toBuffer();
  return `data:image/png;base64,${b.toString("base64")}`;
}

async function cta(idioma: IdiomaDiario, l1: string, l2: string, enlace: string, pie: string, pieArriba = false) {
  return png(
    panel([
      await bloque(idioma, l1, { size: 66, color: ORO, display: true }),
      await bloque(idioma, l2, { size: 34, color: BLANCO, extra: { marginTop: 12 } }),
      pieArriba ? await bloque(idioma, pie, { size: 28, color: LILA, extra: { marginTop: 22 } }) : null,
      <div key="enlace" style={{ marginTop: pieArriba ? 12 : 26, display: "flex", padding: "18px 54px", borderRadius: 999, background: "linear-gradient(135deg, #f1d99a, #d9b45a)", color: "#0b0716", fontSize: 42, fontWeight: 600 }}>{enlace}</div>,
      pieArriba ? null : await bloque(idioma, pie, { size: 28, color: LILA, extra: { marginTop: 18 } }),
    ],
      420,
      0.55,
    ),
  );
}

/** Página de 4 signos: moneda, nombre y consejo, una fila por signo. */
async function paginaSignos(idioma: IdiomaDiario, desde: number, consejos: string[]) {
  const filas = [];
  for (let i = desde; i < desde + 4; i++) {
    const s = SIGNOS[i];
    const nombre = complejo(idioma)
      ? await bloque(idioma, `${NOMBRES_SIGNO[idioma][i]}`, { size: 44, color: ORO, display: true, ancho: 700, extra: { alignSelf: rtl(idioma) ? "flex-end" : "flex-start" } })
      : <span style={{ fontFamily: "Cormorant", fontSize: 46, color: ORO, lineHeight: 1 }}>{NOMBRES_SIGNO[idioma][i]}</span>;
    const frase = complejo(idioma)
      ? await bloque(idioma, consejos[i], { size: 26, color: BLANCO, ancho: 720, extra: { alignSelf: rtl(idioma) ? "flex-end" : "flex-start", marginTop: 4 } })
      : <span style={{ fontSize: 27, color: BLANCO, lineHeight: 1.3, marginTop: 6, maxWidth: 740 }}>{consejos[i]}</span>;
    filas.push(
      <div key={s.id} style={{ display: "flex", flexDirection: rtl(idioma) ? "row-reverse" : "row", alignItems: "center", gap: 26, width: 900, padding: "14px 0", borderBottom: i < desde + 3 ? "1px solid rgba(241,217,154,0.22)" : "none" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
        <img src={await monedaSigno(s.id, 112)} width={112} height={112} alt="" />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: rtl(idioma) ? "flex-end" : "flex-start" }}>
          {nombre}
          {frase}
        </div>
      </div>,
    );
  }
  return png(panel(filas, 760));
}

async function bajarA(url: string, destino: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`No se pudo bajar ${url} (${res.status}).`);
  await writeFile(destino, Buffer.from(await res.arrayBuffer()));
}

/** Escena y música: de una carpeta local (pruebas) o del sitio. */
export async function insumos(dir: string, escena: string, opciones: { local?: string }) {
  const escenaRuta = join(dir, "escena.mp4");
  const musica = join(dir, "musica.mp3");
  if (opciones.local) {
    await writeFile(escenaRuta, await readFile(join(opciones.local, "public/videos/sibila-escenas", `${escena}.mp4`)));
    await writeFile(musica, await readFile(join(opciones.local, "public/marca/musica/arcana-escenario.mp3")));
  } else {
    await Promise.all([bajarA(urlVideo(`sibila-escenas/${escena}.mp4`), escenaRuta), bajarA(`${SITIO}/marca/musica/arcana-escenario.mp3`, musica)]);
  }
  return { escenaRuta, musica };
}

/**
 * Compone el MP4: la escena dos veces (12 s + 12 s, más larga que cualquier video), oscurecida por el
 * degradado, y encima las capas en sus tramos [inicio, fin]. Las capas «flotan» si llevan amplitud.
 */
export async function componer(dir: string, escena: string, musica: string, duracion: number, capas: { archivo: string; inicio: number; fin: number; x?: number; y?: number; flota?: number; fase?: number; filtro?: string }[], inicioMusica: number) {
  const salida = join(dir, "video.mp4");
  const entradas = ["-i", escena, "-i", escena, "-loop", "1", "-framerate", String(FPS), "-t", String(duracion), "-i", join(dir, "degradado.png")];
  for (const c of capas) entradas.push("-loop", "1", "-framerate", String(FPS), "-t", String(duracion), "-i", c.archivo);
  entradas.push("-ss", String(inicioMusica), "-i", musica);
  const escala = `scale=${ANCHO}:${ALTO}:flags=lanczos,fps=${FPS},format=yuv420p`;
  const f: string[] = [
    // El ffmpeg de producción (2018) no tiene xfade: las dos tomas se unen con un fundido corto a oscuro.
    `[0:v]${escala},trim=0:12,setpts=PTS-STARTPTS,fade=t=out:st=11.6:d=0.4[e1]`,
    `[1:v]${escala},trim=0:12,setpts=PTS-STARTPTS,fade=t=in:d=0.4[e2]`,
    `[e1][e2]concat=n=2:v=1:a=0,trim=0:${duracion},setpts=PTS-STARTPTS,eq=brightness=-0.04:saturation=1.05,fade=t=in:d=0.5[b0]`,
    `[b0][2:v]overlay=0:0[b1]`,
  ];
  let previo = "b1";
  capas.forEach((c, i) => {
    const n = i + 3;
    const sale = Math.min(c.fin, duracion) - 0.45;
    f.push(`[${n}:v]format=rgba,${c.filtro ? `${c.filtro},` : ""}fade=t=in:st=${c.inicio}:d=0.45:alpha=1${c.fin < duracion ? `,fade=t=out:st=${sale}:d=0.45:alpha=1` : ""}[c${i}]`);
    const y = c.flota ? `'${c.y ?? 0}+${c.flota}*sin(2*PI*t/2.6+${c.fase ?? 0})'` : String(c.y ?? 0);
    f.push(`[${previo}][c${i}]overlay=x=${c.x ?? 0}:y=${y}:eval=frame:enable='between(t,${c.inicio},${Math.min(c.fin, duracion)})'[v${i}]`);
    previo = `v${i}`;
  });
  f.push(`[${previo}]format=yuv420p,fade=t=out:st=${duracion - 0.5}:d=0.5[v]`);
  const nMusica = capas.length + 3;
  f.push(`[${nMusica}:a]volume=0.6,afade=t=in:d=1,afade=t=out:st=${duracion - 1.8}:d=1.8,atrim=0:${duracion}[a]`);
  await ejecutar(
    rutaFfmpeg(),
    [
      "-v", "error", "-y", ...entradas,
      "-filter_complex", f.join(";"),
      "-map", "[v]", "-map", "[a]",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-r", String(FPS),
      "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-t", String(duracion), "-movflags", "+faststart", salida,
    ],
    { timeout: 240_000, maxBuffer: 10 * 1024 * 1024 },
  );
  return readFile(salida);
}

/** «Tu signo hoy» (23 s): gancho, tres páginas de cuatro signos y la invitación a la página. */
export async function videoSignosHoy(fecha: string, idioma: IdiomaDiario, consejos: string[], opciones: { local?: string } = {}): Promise<Buffer> {
  if (consejos.length !== 12) throw new Error("faltan consejos de signos");
  const t = UI[idioma].signos;
  const dir = await mkdtemp(join(tmpdir(), "sibila-signos-"));
  try {
    const { escenaRuta, musica } = await insumos(dir, escenaSignos(fecha), opciones);
    const capas: Record<string, Buffer> = {
      "degradado.png": await degradado(),
      "cabecera.png": await cabecera(idioma, t.etiqueta, fechaLarga(fecha, idioma)),
      "gancho.png": await png(panel([await bloque(idioma, t.gancho, { size: 76, color: ORO, display: true }), await bloque(idioma, t.gancho2, { size: 34, color: BLANCO, extra: { marginTop: 16 } })], 320)),
      "p1.png": await paginaSignos(idioma, 0, consejos),
      "p2.png": await paginaSignos(idioma, 4, consejos),
      "p3.png": await paginaSignos(idioma, 8, consejos),
      "cta.png": await cta(idioma, t.cta1, t.cta2, "miarcana.com", t.pie),
    };
    await Promise.all(Object.entries(capas).map(([n, b]) => writeFile(join(dir, n), b)));
    const a = (n: string) => join(dir, n);
    return await componer(dir, escenaRuta, musica, 23, [
      { archivo: a("cabecera.png"), inicio: 0.3, fin: 23 },
      { archivo: a("gancho.png"), inicio: 0.4, fin: 3.2 },
      { archivo: a("p1.png"), inicio: 3.2, fin: 8.2 },
      { archivo: a("p2.png"), inicio: 8.2, fin: 13.2 },
      { archivo: a("p3.png"), inicio: 13.2, fin: 18.2 },
      { archivo: a("cta.png"), inicio: 18.2, fin: 23 },
    ], 8);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Una carta boca abajo (dorso del Tarot Arcana) con su número, para que flote sola. */
async function cartaDorso(numero: number, idioma: IdiomaDiario) {
  const dorso = await sharp(await readFile(join(process.cwd(), "public", "cartas", "arcana", "dorso.webp"))).resize(240, 360).png().toBuffer();
  const cifra = idioma === "ar" ? ["١", "٢", "٣"][numero - 1] : idioma === "hi" ? ["१", "२", "३"][numero - 1] : String(numero);
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
      <img src={`data:image/png;base64,${dorso.toString("base64")}`} width={240} height={360} alt="" style={{ borderRadius: 18, border: "4px solid rgba(241,217,154,0.9)", boxShadow: "0 0 50px rgba(241,217,154,0.45)" }} />
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "center", width: 74, height: 74, borderRadius: 999, background: "linear-gradient(135deg, #f1d99a, #d9b45a)", color: "#0b0716", fontSize: 44, fontWeight: 600 }}>{complejo(idioma) ? String(numero) : cifra}</div>
    </div>,
    470,
    280,
  );
}

/** «Elige una carta con Sibila» (16 s): el tema, tres cartas que flotan y la invitación a comentar y a la página. */
export async function videoEligeSibila(fecha: string, idioma: IdiomaDiario, opciones: { local?: string } = {}): Promise<Buffer> {
  const ed = edicionDelDia(fecha);
  const t = UI[idioma].elige;
  const tema = ed.titulo[idioma].split(" · ").slice(1).join(" · ");
  const dir = await mkdtemp(join(tmpdir(), "sibila-elige-"));
  try {
    const { escenaRuta, musica } = await insumos(dir, escenaElige(fecha), opciones);
    const capas: Record<string, Buffer> = {
      "degradado.png": await degradado(),
      "cabecera.png": await cabecera(idioma, t.etiqueta, tema),
      "gancho.png": await png(panel([await bloque(idioma, tema, { size: 82, color: ORO, display: true }), await bloque(idioma, t.gancho2, { size: 34, color: BLANCO, extra: { marginTop: 16 } })], 320)),
      "c1.png": await cartaDorso(1, idioma),
      "c2.png": await cartaDorso(2, idioma),
      "c3.png": await cartaDorso(3, idioma),
      "cta.png": await png(
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 980, padding: "26px 40px", borderRadius: 36, background: "rgba(11,7,22,0.82)", border: "2px solid rgba(241,217,154,0.55)" }}>
            {await bloque(idioma, t.cta1, { size: 58, color: ORO, display: true })}
            {await bloque(idioma, t.cta2, { size: 32, color: BLANCO, extra: { marginTop: 8 } })}
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 18, flexDirection: rtl(idioma) ? "row-reverse" : "row" }}>
              {await bloque(idioma, t.pie, { size: 28, color: LILA, ancho: 420 })}
              <div style={{ display: "flex", padding: "12px 40px", borderRadius: 999, background: "linear-gradient(135deg, #f1d99a, #d9b45a)", color: "#0b0716", fontSize: 36, fontWeight: 600 }}>miarcana.com</div>
            </div>
          </div>
        </div>,
      ),
    };
    await Promise.all(Object.entries(capas).map(([n, b]) => writeFile(join(dir, n), b)));
    const a = (n: string) => join(dir, n);
    // Cartas en la franja baja (y ≈ 1010–1480), lejos de la cara; la invitación entra debajo a los 7 s y se queda.
    const yCartas = 1000;
    return await componer(dir, escenaRuta, musica, 16, [
      { archivo: a("cabecera.png"), inicio: 0.3, fin: 16 },
      { archivo: a("gancho.png"), inicio: 0.4, fin: 3.2 },
      { archivo: a("c1.png"), inicio: 3.2, fin: 16, x: 60, y: yCartas, flota: 12, fase: 0 },
      { archivo: a("c2.png"), inicio: 3.5, fin: 16, x: 400, y: yCartas - 20, flota: 12, fase: 2.1 },
      { archivo: a("c3.png"), inicio: 3.8, fin: 16, x: 740, y: yCartas, flota: 12, fase: 4.2 },
      { archivo: a("cta.png"), inicio: 7, fin: 16 },
    ], 30);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Texto del post. El de «Elige una carta» lleva el título de la edición: con él se reconoce para responder. */
export function textoPost(formato: "signos" | "elige", fecha: string, idioma: IdiomaDiario, red: "instagram" | "facebook" | "youtube") {
  const campana = formato === "signos" ? "sibila-signos" : "sibila-elige";
  const ruta = rutaIdioma(idioma, formato === "signos" ? "/horoscopo" : "/tarot");
  const fuente = red === "facebook" ? "facebook" : red === "youtube" ? "youtube" : "instagram";
  const enlace = `${SITIO.replace(/^https?:\/\//, "")}${ruta}?utm_source=${fuente}&utm_medium=video&utm_campaign=${campana}`;
  const visitar: Record<IdiomaDiario, string> = {
    es: red === "instagram" ? "Visita miarcana.com (enlace en la bio) ✨" : `Visita nuestra página: ${enlace} ✨`,
    en: red === "instagram" ? "Visit miarcana.com (link in bio) ✨" : `Visit our page: ${enlace} ✨`,
    tr: red === "instagram" ? "miarcana.com'u ziyaret et (bağlantı biyografide) ✨" : `Sayfamızı ziyaret et: ${enlace} ✨`,
    ar: red === "instagram" ? "زوروا miarcana.com (الرابط في البايو) ✨" : `زوروا صفحتنا: ${enlace} ✨`,
    hi: red === "instagram" ? "miarcana.com पर आइए (लिंक बायो में) ✨" : `हमारी वेबसाइट पर आइए: ${enlace} ✨`,
  };
  if (formato === "signos") {
    const f = fechaLarga(fecha, idioma);
    const cuerpo: Record<IdiomaDiario, string> = {
      es: `Tu signo hoy, ${f} 🌙\nBusca tu signo: este es el consejo de Sibila para ti. ¿Te tocó? Cuéntanos en los comentarios 👇\nTu horóscopo completo (amor, trabajo y bienestar) es gratis cada día.\n${visitar.es}\n#horoscopo #signoszodiacales #astrologia #sibila #arcana`,
      en: `Your sign today, ${f} 🌙\nFind your sign: this is Sibila's advice for you. Did it hit home? Tell us in the comments 👇\nYour full horoscope (love, work and wellbeing) is free every day.\n${visitar.en}\n#horoscope #zodiacsigns #astrology #sibila #arcana`,
      tr: `Bugün burcun, ${f} 🌙\nBurcunu bul: Sibila'nın sana tavsiyesi bu. Sana uydu mu? Yorumlarda anlat 👇\nGünlük burç yorumunun tamamı (aşk, iş ve huzur) her gün ücretsiz.\n${visitar.tr}\n#burçlar #astroloji #günlükburç #sibila #arcana`,
      ar: `برجك اليوم، ${f} 🌙\nابحث عن برجك: هذه نصيحة سيبيلا لك. هل لامستك؟ أخبرنا في التعليقات 👇\nبرجك الكامل (الحب والعمل والراحة) مجاني كل يوم.\n${visitar.ar}\n#الأبراج #برجك_اليوم #علم_الفلك #سيبيلا #arcana`,
      hi: `आज आपकी राशि, ${f} 🌙\nअपनी राशि खोजिए: यह सिबिला की आपके लिए सलाह है। सही लगी? कमेंट में बताइए 👇\nआपका पूरा राशिफल (प्यार, काम और सेहत) हर दिन मुफ़्त है।\n${visitar.hi}\n#राशिफल #आज_का_राशिफल #ज्योतिष #सिबिला #arcana`,
    };
    return cuerpo[idioma];
  }
  const ed = edicionDelDia(fecha);
  const cuerpo: Record<IdiomaDiario, string> = {
    es: `${ed.titulo.es} 🔮\nRespira, mira las tres cartas y elige: ¿1, 2 o 3? Comenta tu número 👇 y Sibila te revela tu carta.\n${visitar.es}\n#tarot #eligeunacarta #tarotreading #sibila #arcana`,
    en: `${ed.titulo.en} 🔮\nBreathe, look at the three cards and choose: 1, 2 or 3? Comment your number 👇 and Sibila will reveal your card.\n${visitar.en}\n#tarot #pickacard #tarotreading #sibila #arcana`,
    tr: `${ed.titulo.tr} 🔮\nNefes al, üç karta bak ve seç: 1, 2 mi 3 mü? Numaranı yorumlara yaz 👇 Sibila kartını açıklasın.\n${visitar.tr}\n#tarot #birkartseç #tarotfalı #sibila #arcana`,
    ar: `${ed.titulo.ar} 🔮\nتنفّس، انظر إلى الأوراق الثلاث واختر: ١ أو ٢ أو ٣؟ اكتب رقمك في التعليقات 👇 وستكشف لك سيبيلا ورقتك.\n${visitar.ar}\n#تاروت #اختر_ورقة #قراءة_التاروت #سيبيلا #arcana`,
    hi: `${ed.titulo.hi} 🔮\nसाँस लीजिए, तीनों कार्ड देखिए और चुनिए: 1, 2 या 3? कमेंट में अपना नंबर लिखिए 👇 सिबिला आपका कार्ड बताएगी।\n${visitar.hi}\n#टैरो #एक_कार्ड_चुनें #टैरोरीडिंग #सिबिला #arcana`,
  };
  return cuerpo[idioma];
}

/** Título del Short de YouTube (solo es y en). */
export function tituloYoutube(formato: "signos" | "elige", fecha: string, idioma: IdiomaDiario) {
  if (formato === "signos") return idioma === "en" ? `Your sign today, ${fechaLarga(fecha, "en")} 🌙 #shorts` : `Tu signo hoy, ${fechaLarga(fecha, "es")} 🌙 #shorts`;
  const ed = edicionDelDia(fecha);
  return `${idioma === "en" ? ed.titulo.en : ed.titulo.es} 🔮 #shorts`;
}
