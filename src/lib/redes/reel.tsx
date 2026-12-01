import "server-only";
import { ImageResponse } from "next/og";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { simboloDataUri } from "@/lib/marca/simbolo";
import { MAZOS } from "@/lib/tarot/mazos";
import { PAQUETE_PRUEBA } from "@/lib/creditos";
import { tresMonedas } from "@/lib/monedas";
import { cartaDelDia, frase, mazoDelDia } from "./carta-dia";
import { fechaLargaEs } from "./calendario";
import { filtroAudio, frases, narrar, tiemposConVoz } from "./voz";

/**
 * Reel de la carta del día (1080×1920, 10 s): la carta aparece sobre el cielo
 * con un acercamiento lento, estrellas que suben, el nombre y la frase, y al
 * final la invitación a una tirada de pago; si hay voz de Sibila (voz.ts), ella
 * lo narra y el video se alarga lo necesario. Las capas se dibujan con
 * ImageResponse (como las tarjetas) y ffmpeg las anima. El video se guarda en
 * el bucket público "redes" de Supabase para que Meta lo descargue.
 */
export const ANCHO = 1080;
export const ALTO = 1920;
export const FPS = 24;
const DURACION = 10;
export const BUCKET = "redes";

export const ejecutar = promisify(execFile);

export function rutaFfmpeg(): string {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- el paquete resuelve el binario de la plataforma en tiempo de ejecución
  return (require("@ffmpeg-installer/ffmpeg") as { path: string }).path;
}

export async function fuentes() {
  const leer = (f: string) => readFile(join(process.cwd(), "src/app/fuentes", f));
  const [cormorant, inter, interSemi, simbolos] = await Promise.all([leer("CormorantGaramond-SemiBold.ttf"), leer("Inter-Medium.ttf"), leer("Inter-SemiBold.ttf"), leer("NotoSansSymbols2.ttf")]);
  return [
    { name: "Cormorant", data: cormorant, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: interSemi, weight: 600 as const, style: "normal" as const },
    { name: "Simbolos", data: simbolos, weight: 400 as const, style: "normal" as const },
  ];
}

/** Una capa del reel (PNG 1080×alto) dibujada con ImageResponse. */
export async function png(nodo: React.ReactElement, alto = ALTO, ancho = ANCHO): Promise<Buffer> {
  const r = new ImageResponse(nodo, { width: ancho, height: alto, fonts: await fuentes() });
  return Buffer.from(await r.arrayBuffer());
}

/** Estrellas deterministas (misma fecha, mismo cielo). */
export function estrellas(semilla: number, cantidad: number, alto: number) {
  let s = semilla || 1;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: cantidad }, () => ({ x: azar() * ANCHO, y: azar() * alto, r: 1 + azar() * 3, o: 0.25 + azar() * 0.6 }));
}

/** Lo que el reel dice en pantalla y en voz: en español por defecto; carta-dia-idiomas.ts arma las otras versiones. */
export interface TextosReel {
  idioma: string;
  etiqueta: string;
  fechaMazo: string;
  nombre: string;
  frase: string;
  ctaPregunta: string;
  ctaTitulo: string;
  ctaPrecio: string;
  ctaEnlace: string;
  ctaPie: string;
  voz: [string, string];
}

export function textosReelEs(fecha: string): TextosReel {
  const carta = cartaDelDia(fecha);
  const mazo = mazoDelDia(fecha);
  const nombreMazo = mazo === "arcana" ? "Tarot Arcana" : MAZOS[mazo].nombre;
  return {
    idioma: "es",
    etiqueta: "Carta del día",
    fechaMazo: `${fechaLargaEs(fecha)} · ${nombreMazo}`,
    nombre: carta.nombre,
    frase: frase(carta.significado, 150),
    ctaPregunta: "¿Quieres tu propia tirada?",
    ctaTitulo: "Sibila te lee tres cartas sobre tu pregunta",
    ctaPrecio: tresMonedas(PAQUETE_PRUEBA.precioCOP, PAQUETE_PRUEBA.precioUSDCentavos),
    ctaEnlace: "miarcana.com",
    ctaPie: "Tu carta del día es gratis, todos los días",
    voz: [frases(`Hoy tu carta es ${carta.nombre}`, frase(carta.significado, 150)), "¿Quieres tu propia tirada? Te leo tres cartas en miarcana.com. Y tu carta del día es gratis, todos los días."],
  };
}

/**
 * Texto en árabe para el reel: ImageResponse no une las letras árabes ni las ordena de derecha a izquierda, así que
 * se dibuja con Pango (sharp) y entra a la capa como imagen.
 */
let fuentesPango: Promise<void> | null = null;
/**
 * En el servidor no hay fuentes del sistema: la fuente árabe no trae cifras latinas, «·» ni «.», y salían cuadros.
 * Se le da a Pango (fontconfig) la carpeta de nuestras fuentes, así lo que falte lo dibuja Inter o Cormorant.
 * Debe quedar fijado antes del primer texto de sharp en el proceso.
 */
function prepararFuentesPango() {
  return (fuentesPango ??= (async () => {
    if (process.env.FONTCONFIG_FILE) return;
    const conf = join(tmpdir(), "arcana-fonts.conf");
    const dir = join(process.cwd(), "src/app/fuentes");
    await writeFile(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${dir}</dir><cachedir>${join(tmpdir(), "arcana-fontcache")}</cachedir></fontconfig>`);
    process.env.FONTCONFIG_FILE = conf;
  })());
}

export function textoArabe(texto: string, pt: number, color: string, ancho: number) {
  return textoPango(texto, pt, color, ancho, "ar");
}

/** Árabe o devanagari (hindi): ImageResponse no une ni ordena esas letras; Pango sí. */
export async function textoPango(texto: string, pt: number, color: string, ancho: number, escritura: "ar" | "hi"): Promise<{ uri: string; ancho: number; alto: number }> {
  await prepararFuentesPango();
  const escapado = texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const [familia, archivo] = escritura === "hi" ? ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"] : ["Noto Naskh Arabic", "NotoNaskhArabic-SemiBold.ttf"];
  const imagen = await sharp({
    text: { text: `<span foreground="${color}">${escapado}</span>`, font: `${familia}, Inter ${pt}`, fontfile: join(process.cwd(), "src/app/fuentes", archivo), rgba: true, width: ancho, align: "centre", wrap: "word", spacing: Math.round(pt * (escritura === "hi" ? 0.25 : 0.12)) },
  })
    .png()
    .toBuffer();
  const { width = ancho, height = pt } = await sharp(imagen).metadata();
  return { uri: `data:image/png;base64,${imagen.toString("base64")}`, ancho: width, alto: height };
}

async function capas(fecha: string, t: TextosReel = textosReelEs(fecha)) {
  const carta = cartaDelDia(fecha);
  const mazo = mazoDelDia(fecha);
  const ar = t.idioma === "ar" || t.idioma === "hi";
  // Un texto del reel: <span> con las fuentes de siempre, o imagen de Pango si es árabe o hindi.
  const bloque = async (texto: string, estilo: { size: number; color: string; display?: boolean; ancho?: number; extra?: React.CSSProperties }) => {
    if (ar) {
      const img = await textoPango(texto, Math.round(estilo.size * (estilo.display ? 0.95 : 1.15) * (t.idioma === "hi" ? 0.9 : 1)), estilo.color, estilo.ancho ?? 860, t.idioma === "hi" ? "hi" : "ar");
      // eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image
      return <img src={img.uri} width={img.ancho} height={img.alto} alt="" style={estilo.extra} />;
    }
    return <span style={{ ...(estilo.display ? { fontFamily: "Cormorant" } : {}), fontSize: estilo.size, color: estilo.color, textAlign: "center", lineHeight: estilo.display ? 1.05 : 1.4, ...estilo.extra }}>{texto}</span>;
  };
  const semilla = Number(fecha.replace(/-/g, "")) % 2147483647;

  // Ilustración a 900 px de alto (las de Rider-Waite son más angostas).
  const original = await readFile(join(process.cwd(), "public", "cartas", mazo, `${carta.id}.webp`));
  const imagen = await sharp(original).resize({ height: 900 }).png().toBuffer();
  const { width: anchoCarta = 600 } = await sharp(imagen).metadata();
  const cartaUri = `data:image/png;base64,${imagen.toString("base64")}`;
  const logo = simboloDataUri();

  const fondo = await png(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "radial-gradient(900px 900px at 50% 38%, rgba(139,108,246,0.42), rgba(11,7,22,0) 70%), linear-gradient(180deg, #1a0f3a 0%, #0b0716 70%)" }}>
      {estrellas(semilla, 140, ALTO).map((e, i) => (
        <div key={i} style={{ position: "absolute", left: e.x, top: e.y, width: e.r * 2, height: e.r * 2, borderRadius: 999, background: "#fff6d8", opacity: e.o }} />
      ))}
      <div style={{ position: "absolute", left: (ANCHO - anchoCarta) / 2 - 40, top: 330, width: anchoCarta + 80, height: 980, borderRadius: 60, background: "radial-gradient(closest-side, rgba(241,217,154,0.45), rgba(241,217,154,0))" }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
      <img src={cartaUri} width={anchoCarta} height={900} alt="" style={{ position: "absolute", left: (ANCHO - anchoCarta) / 2, top: 370, borderRadius: 26, border: "5px solid rgba(241,217,154,0.85)", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }} />
    </div>,
  );

  const cabecera = await png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 120 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
        <img src={logo} width={76} height={76} alt="" />
        <span style={{ fontFamily: "Cormorant", fontSize: 60, color: "#f1d99a" }}>Arcana</span>
      </div>
      {ar ? await bloque(t.etiqueta, { size: 44, color: "#b7a5ff", extra: { marginTop: 22 } }) : <span style={{ marginTop: 22, fontSize: 30, letterSpacing: 8, textTransform: "uppercase", color: "#b7a5ff" }}>{t.etiqueta}</span>}
      {await bloque(t.fechaMazo, { size: 32, color: "#ece6f7", extra: { marginTop: 8 } })}
    </div>,
  );

  const texto = await png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 170 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 960, padding: "34px 48px", borderRadius: 36, background: "rgba(11,7,22,0.72)", border: "1px solid rgba(241,217,154,0.3)" }}>
        {await bloque(t.nombre, { size: t.nombre.length > 22 ? 70 : 86, color: "#f1d99a", display: true })}
        {await bloque(t.frase, { size: 34, color: "#ece6f7", extra: { marginTop: 16 } })}
      </div>
    </div>,
  );

  const cta = await png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 170 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 940, padding: "40px 48px", borderRadius: 40, background: "rgba(11,7,22,0.82)", border: "2px solid rgba(241,217,154,0.55)" }}>
        {await bloque(t.ctaPregunta, { size: 34, color: "#b7a5ff", extra: { letterSpacing: ar ? 0 : 2 } })}
        {await bloque(t.ctaTitulo, { size: 78, color: "#f1d99a", display: true, extra: { marginTop: 14 } })}
        <span style={{ marginTop: 16, fontSize: 34, color: "#ece6f7", textAlign: "center" }}>{t.ctaPrecio}</span>
        <div style={{ marginTop: 28, display: "flex", padding: "20px 56px", borderRadius: 999, background: "linear-gradient(135deg, #f1d99a, #d9b45a)", color: "#0b0716", fontSize: 40, fontWeight: 600 }}>{t.ctaEnlace}</div>
        {await bloque(t.ctaPie, { size: 28, color: "#a89fc0", extra: { marginTop: 18 } })}
      </div>
    </div>,
  );

  const capaEstrellas = await png(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
      {estrellas(semilla + 7, 70, 2400).map((e, i) => (
        <div key={i} style={{ position: "absolute", left: e.x, top: e.y, width: e.r * 2.4, height: e.r * 2.4, borderRadius: 999, background: "radial-gradient(circle, #fff6d8 0%, rgba(241,217,154,0) 70%)", opacity: e.o }} />
      ))}
    </div>,
    2400,
  );

  return { fondo, cabecera, texto, cta, capaEstrellas };
}

/** Genera el MP4 del reel de esa fecha y lo devuelve como Buffer. */
export async function generarReel(fecha: string, t: TextosReel = textosReelEs(fecha)): Promise<Buffer> {
  const c = await capas(fecha, t);
  const dir = await mkdtemp(join(tmpdir(), "reel-"));
  try {
    await Promise.all([
      writeFile(join(dir, "fondo.png"), c.fondo),
      writeFile(join(dir, "cabecera.png"), c.cabecera),
      writeFile(join(dir, "texto.png"), c.texto),
      writeFile(join(dir, "cta.png"), c.cta),
      writeFile(join(dir, "estrellas.png"), c.capaEstrellas),
    ]);
    const voz = await narrar(dir, t.voz);
    const tiempos = tiemposConVoz(voz, { inicio: 0.8, cierreMinimo: 6.9, duracionMinima: DURACION });
    const duracion = tiempos.duracion;
    const salida = join(dir, "reel.mp4");
    const marcos = FPS * duracion;
    const filtro = [
      // Acercamiento lento sobre el fondo con la carta (se escala al doble para que no tiemble).
      `[0:v]scale=${ANCHO * 2}:${ALTO * 2},zoompan=z='1+0.09*on/${marcos}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${ANCHO}x${ALTO}:fps=${FPS},fade=t=in:st=0:d=0.8[base]`,
      `[1:v]format=rgba,fade=t=in:st=0.5:d=0.7:alpha=1[cab]`,
      `[2:v]format=rgba,fade=t=in:st=1.6:d=0.7:alpha=1,fade=t=out:st=${tiempos.cierre - 0.5}:d=0.5:alpha=1[txt]`,
      `[3:v]format=rgba,fade=t=in:st=${tiempos.cierre}:d=0.6:alpha=1[cta]`,
      `[4:v]format=rgba[est]`,
      `[base][est]overlay=x=0:y='-t*28':eval=frame[b1]`,
      `[b1][cab]overlay=0:0[b2]`,
      `[b2][txt]overlay=0:0[b3]`,
      `[b3][cta]overlay=0:0,format=yuv420p[v]`,
      // Fondo sonoro suave (acorde en La con eco) y, encima, la voz de Sibila.
      filtroAudio(5, duracion, voz, { inicio: 0.8, vozCierre: tiempos.vozCierre }),
    ].join(";");
    const imagen = (archivo: string) => ["-loop", "1", "-framerate", String(FPS), "-t", String(duracion), "-i", join(dir, archivo)];
    const tono = (f: number) => ["-f", "lavfi", "-t", String(duracion), "-i", `sine=frequency=${f}:sample_rate=44100`];
    await ejecutar(
      rutaFfmpeg(),
      [
        "-v", "error", "-y",
        ...imagen("fondo.png"), ...imagen("cabecera.png"), ...imagen("texto.png"), ...imagen("cta.png"), ...imagen("estrellas.png"),
        ...tono(110), ...tono(164.81), ...tono(220), ...tono(277.18),
        ...(voz ? voz.archivos.flatMap((a) => ["-i", a]) : []),
        "-filter_complex", filtro,
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-r", String(FPS),
        "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
        "-t", String(duracion), "-movflags", "+faststart",
        salida,
      ],
      { timeout: 240_000, maxBuffer: 10 * 1024 * 1024 },
    );
    return await readFile(salida);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function asegurarBucket(admin: SupabaseClient<Database>) {
  const { data } = await admin.storage.getBucket(BUCKET);
  if (data) return;
  const { error } = await admin.storage.createBucket(BUCKET, { public: true, fileSizeLimit: "50MB", allowedMimeTypes: ["video/mp4", "image/png", "image/jpeg"] });
  if (error && !/already exists/i.test(error.message)) throw new Error(`bucket ${BUCKET}: ${error.message}`);
}

/**
 * URL pública del reel de esa fecha. Si ya se generó, la reutiliza (la
 * corrida de la tarde no lo vuelve a fabricar).
 */
export async function reelCartaDelDia(admin: SupabaseClient<Database>, fecha: string, opciones: { regenerar?: boolean; textos?: TextosReel } = {}): Promise<string> {
  await asegurarBucket(admin);
  const sufijo = opciones.textos && opciones.textos.idioma !== "es" ? `-${opciones.textos.idioma}` : "";
  const archivo = `carta-dia-${fecha}${sufijo}.mp4`;
  const ruta = `reels/${archivo}`;
  const { data: url } = admin.storage.from(BUCKET).getPublicUrl(ruta);
  if (!opciones.regenerar) {
    const { data: existentes } = await admin.storage.from(BUCKET).list("reels", { search: archivo });
    if (existentes?.some((f) => f.name === archivo)) return url.publicUrl;
  }
  const video = await generarReel(fecha, opciones.textos);
  const { error } = await admin.storage.from(BUCKET).upload(ruta, video, { contentType: "video/mp4", upsert: true, cacheControl: "86400" });
  if (error) throw new Error(`subir reel: ${error.message}`);
  return url.publicUrl;
}
