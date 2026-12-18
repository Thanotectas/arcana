// Muestras locales de los videos diarios de Sibila (no publica nada; escena y música salen del repositorio).
// Uso, desde la raíz: npx tsx --conditions=react-server marketing/videos/96-sibila-diario/muestra.tsx <fecha> <idioma> <carpeta> [consejos.json]
// consejos.json: los 12 consejos del día ya extraídos (Aries…Piscis).
import { readFile, writeFile } from "node:fs/promises";
import { consejoDelHoroscopo, mayuscula, videoEligeSibila, videoSignosHoy, type IdiomaDiario } from "../../../src/lib/redes/sibila-diario";

const [fecha, idioma, salida, json] = process.argv.slice(2) as [string, IdiomaDiario, string, string | undefined];
(async () => {
  const raiz = process.cwd();
  if (json) {
    const consejos = (JSON.parse(await readFile(json, "utf8")) as string[]).map((c) => mayuscula(consejoDelHoroscopo(c), idioma));
    console.log(consejos.join("\n"));
    await writeFile(`${salida}/signos-${fecha}-${idioma}.mp4`, await videoSignosHoy(fecha, idioma, consejos, { local: raiz }));
  }
  await writeFile(`${salida}/elige-${fecha}-${idioma}.mp4`, await videoEligeSibila(fecha, idioma, { local: raiz }));
  console.log("listo", idioma);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
