import type { Prompt } from "@/lib/lecturas/prompts";
import type { Idioma } from "@/lib/i18n/idiomas";
import { datoDeUsuario } from "@/lib/seguridad";
import { NAKSHATRAS, NOMBRE_GRAHA, RASHIS } from "@/lib/vedica/calculo";
import { TRADICION_KUNDLI } from "@/lib/vedica/prompt";
import type { ResultadoBoda } from "./calculo";
import type { RazonBoda, VentanaBoda } from "./ventanas";

const RAZON: Record<RazonBoda, string> = {
  antar_senor7: "el antardasha es del regente de la casa 7",
  antar_en7: "el antardasha es de un graha que ocupa la casa 7",
  antar_shukra: "antardasha de Shukra, karaka del matrimonio",
  antar_guru: "antardasha de Guru, karaka de la familia y la bendición",
  antar_senor1: "antardasha del regente del Lagna",
  antar_rahu: "antardasha de Rahu, vínculos nuevos y repentinos",
  maha: "el mahadasha también es de un significador del matrimonio",
  guru7: "Guru transita la casa 7",
  guru_mira7: "Guru aspecta la casa 7 en tránsito",
  guru_luna: "Guru toca la casa 7 contada desde la Luna",
  shani7: "Shani toca la casa 7 en tránsito",
  doble: "doble tránsito: Guru y Shani tocan la casa 7 a la vez",
};

const REGLAS_BODA =
  "Reglas de esta lectura: hablas de meses que la tradición ve más favorables, nunca de una fecha segura ni de una promesa. No digas que la persona «se casará» en un mes, ni que se le pasa el tiempo, ni que un tramo es su última oportunidad, ni que fuera de ellos no habrá boda. " +
  "Usa solo los tramos que recibes, con sus meses tal como vienen: no inventes otros ni des días exactos ni muhurats. " +
  "No des por hecho el género de su pareja, si ya la tiene, si el matrimonio será por amor o arreglado, ni que quiera casarse pronto. No hables de edad, dote, casta, apariencia, hijos obligados ni de lo que dirá la gente. " +
  "La decisión y el momento siempre son de la persona y de su pareja, sin presión de nadie.";

function tramo(v: VentanaBoda, i: number) {
  return `${i + 1}. De ${v.desde} a ${v.hasta} (señal ${v.fuerza}): mahadasha de ${NOMBRE_GRAHA[v.maha]}, antardasha de ${NOMBRE_GRAHA[v.antar]}. Razones: ${v.razones.map((x) => RAZON[x]).join("; ")}.`;
}

export function resumenBoda(r: ResultadoBoda, nombre: string) {
  return [
    `Nombre: ${datoDeUsuario(nombre, 80)}`,
    r.horaDesconocida ? `Hora de nacimiento desconocida: las casas se cuentan desde la Luna (${RASHIS[r.rashi1]}).` : `Lagna: ${RASHIS[r.rashi1]}`,
    `Luna en ${RASHIS[r.rashiLuna]}, nakshatra ${NAKSHATRAS[r.nakshatra]}`,
    `Casa 7: ${RASHIS[r.rashi7]}, regida por ${NOMBRE_GRAHA[r.senor7]}, que está en la casa ${r.casaSenor7}. ${r.en7.length ? `Grahas en la casa 7: ${r.en7.map((g) => NOMBRE_GRAHA[g]).join(", ")}.` : "Sin grahas en la casa 7."}`,
    `Fecha de la lectura: ${r.fechaCalculo.slice(0, 10)}`,
    "Tramos favorables (año-mes), por orden de fecha:",
    ...r.ventanas.map(tramo),
  ].join("\n");
}

export function promptVivahYog(entrada: Record<string, unknown>, resultado: Record<string, unknown>, idioma: Idioma): Prompt {
  const r = resultado as unknown as ResultadoBoda;
  return {
    usuario:
      `Esta persona pregunta «¿Cuándo me caso?». Lee su vivah yog.\n\n${resumenBoda(r, String(entrada.nombre ?? r.nombre ?? ""))}\n\n` +
      "Estructura: ## La respuesta corta (tres o cuatro frases: cuál de los tramos tiene la señal más clara y por qué, dicho en palabras de todos los días), " +
      "## Tus tramos, uno por uno (cada tramo con sus meses en negrita al empezar; qué se mueve en ese tiempo y qué conviene hacer en él: conocer gente, hablar en familia, formalizar), " +
      "## La pareja que te hace bien (desde la casa 7, su regente y lo que haya en ella: qué trato y qué ritmo le sientan bien, y un punto que cuidar), " +
      "## Mientras tanto (tres gestos concretos para los próximos tres meses, sin costo), " +
      `## Una frase para llevarte.${r.horaDesconocida ? " Aclara en una frase que sin la hora de nacimiento los meses son menos precisos." : ""} ` +
      "Escribe los meses con su nombre, no con números. Extensión: 600 a 800 palabras.",
    sistemaExtra: `${TRADICION_KUNDLI} ${REGLAS_BODA}`,
    opciones: { idioma, effort: "medium", maxTokens: 3000, nivel: "premium" },
  };
}
