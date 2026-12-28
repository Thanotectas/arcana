// Muestras locales de los videos en árabe que piden la fecha de nacimiento (no publica nada).
// Uso, desde la raíz: npx tsx --conditions=react-server marketing/videos/96-sibila-diario/muestra-fecha.tsx <fecha> <carpeta> [juego]
import { writeFile } from "node:fs/promises";
import { JUEGOS_FECHA, videoFechaArabe, type JuegoFecha } from "../../../src/lib/redes/sibila-fecha";

const [fecha, salida, juego] = process.argv.slice(2) as [string, string, JuegoFecha | undefined];
(async () => {
  for (const j of juego ? [juego] : JUEGOS_FECHA) {
    await writeFile(`${salida}/fecha-${j}-${fecha}-ar.mp4`, await videoFechaArabe(fecha, j, { local: process.cwd() }));
    console.log("listo", j);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
