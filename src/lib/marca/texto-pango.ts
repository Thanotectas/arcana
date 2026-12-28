import "server-only";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

/**
 * Texto en árabe o hindi como imagen: ImageResponse no une las letras árabes ni las ordena de derecha a izquierda,
 * ni arma las sílabas del devanagari, así que se dibuja con Pango (sharp) y entra a la composición como imagen.
 * Lo usan los reels, las fotos anotadas y las tarjetas para compartir.
 */
let fuentesPango: Promise<void> | null = null;
/**
 * En el servidor no hay fuentes del sistema: la fuente árabe no trae cifras latinas, «·» ni «.», y salían cuadros.
 * Se le da a Pango (fontconfig) la carpeta de nuestras fuentes, así lo que falte lo dibuja Inter o Cormorant.
 * Debe quedar fijado antes del primer texto de sharp en el proceso.
 */
export function prepararFuentesPango() {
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
