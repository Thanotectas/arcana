/**
 * El cielo védico de un día para el Rashifal: posiciones siderales (Lahiri) de los nueve grahas, el gochar (tránsito)
 * de cada uno contado desde el rashi lunar de la persona, y el panchang básico del día (tithi, paksha, nakshatra y
 * vara). En la India el rashifal se lee desde la Luna de nacimiento, no desde el Sol.
 */
import { posiciones } from "../astro/efemerides";
import { ayanamsaLahiri } from "../herramientas/sideral";
import { GRAHAS, casaDesde, nakshatraDe, type IdGraha } from "../vedica/calculo";

export const SLUGS_RASHI = ["mesha", "vrishabha", "mithuna", "karka", "simha", "kanya", "tula", "vrishchika", "dhanu", "makara", "kumbha", "meena"] as const;
export type SlugRashi = (typeof SLUGS_RASHI)[number];

export const SIMBOLO_RASHI = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

export function rashiPorSlug(slug: string) {
  const i = SLUGS_RASHI.indexOf(slug as SlugRashi);
  return i < 0 ? null : i;
}

/** Fecha de hoy en la India (YYYY-MM-DD): el rashifal cambia a medianoche de la India. */
export function fechaIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Amanecer aproximado de la India (6:00 IST) del día: el instante del panchang y del rashifal. */
export function instanteIndia(fecha: string) {
  return new Date(`${fecha}T06:00:00+05:30`);
}

export interface GrahaGochar {
  id: IdGraha;
  rashi: number;
  casa: number; // desde el rashi de la persona
  retrogrado: boolean;
}

export interface Panchang {
  tithi: number; // 1-30 (1-15 shukla, 16-30 krishna)
  paksha: "shukla" | "krishna";
  nakshatra: number; // de la Luna, 0-26
  rashiLuna: number;
  vara: number; // 0 = domingo
}

const norm = (g: number) => ((g % 360) + 360) % 360;

/** Longitudes siderales de los grahas en un instante. */
export function grahasSiderales(instante: Date) {
  const ayan = ayanamsaLahiri(instante);
  const pos = posiciones(instante);
  const de = (c: string) => pos.find((p) => p.cuerpo === c)!;
  const lon = (c: string) => norm(de(c).longitud - ayan);
  const rahu = lon("nodo_norte");
  const tabla: Record<IdGraha, { lon: number; retro: boolean }> = {
    surya: { lon: lon("sol"), retro: false },
    chandra: { lon: lon("luna"), retro: false },
    mangal: { lon: lon("marte"), retro: de("marte").retrogrado },
    budh: { lon: lon("mercurio"), retro: de("mercurio").retrogrado },
    guru: { lon: lon("jupiter"), retro: de("jupiter").retrogrado },
    shukra: { lon: lon("venus"), retro: de("venus").retrogrado },
    shani: { lon: lon("saturno"), retro: de("saturno").retrogrado },
    rahu: { lon: rahu, retro: true },
    ketu: { lon: norm(rahu + 180), retro: true },
  };
  return tabla;
}

export function panchangDe(instante: Date): Panchang {
  const g = grahasSiderales(instante);
  const elong = norm(g.chandra.lon - g.surya.lon);
  const tithi = Math.floor(elong / 12) + 1;
  const vara = new Date(instante.getTime() + 5.5 * 3600000).getUTCDay();
  return { tithi, paksha: tithi <= 15 ? "shukla" : "krishna", nakshatra: nakshatraDe(g.chandra.lon).nakshatra, rashiLuna: Math.floor(g.chandra.lon / 30), vara };
}

export function gocharDe(rashi: number, instante: Date): GrahaGochar[] {
  const g = grahasSiderales(instante);
  return GRAHAS.map((id) => {
    const r = Math.floor(g[id].lon / 30);
    return { id, rashi: r, casa: casaDesde(r, rashi), retrogrado: g[id].retro };
  });
}

/** El graha regente de cada día de la semana (domingo = Surya…), con su color y su número del día. */
export const SENOR_VARA: IdGraha[] = ["surya", "chandra", "mangal", "budh", "guru", "shukra", "shani"];
export const COLOR_VARA = [
  { clave: "naranja", hex: "#f08a24" },
  { clave: "blanco", hex: "#f5f1e6" },
  { clave: "rojo", hex: "#d9443b" },
  { clave: "verde", hex: "#3fae6a" },
  { clave: "amarillo", hex: "#f2d23c" },
  { clave: "rosa", hex: "#ec8fb5" },
  { clave: "azulOscuro", hex: "#2c3f86" },
];
const NUMERO_GRAHA: Record<IdGraha, number> = { surya: 1, chandra: 2, guru: 3, rahu: 4, budh: 5, shukra: 6, ketu: 7, shani: 8, mangal: 9 };

/** Número de la suerte del día para un rashi: el del regente del día sumado al del rashi, reducido a 1-9. */
export function numeroDelDia(rashi: number, vara: number) {
  const n = NUMERO_GRAHA[SENOR_VARA[vara]] + rashi + 1;
  return ((n - 1) % 9) + 1;
}

/** Temas de cada casa contada desde la Luna (para el modelo). */
const TEMA_CASA = [
  "la mente y el ánimo", "el dinero, la familia y la palabra", "el valor, los hermanos y los viajes cortos", "el hogar, la madre y la paz interior",
  "el amor, los hijos y la creatividad", "el trabajo diario, los rivales y las deudas", "la pareja y los socios", "los cambios, lo oculto y la herencia",
  "la suerte, los maestros y los viajes largos", "la carrera y la reputación", "las ganancias, los amigos y los deseos", "los gastos, el descanso y lo espiritual",
];
const NOMBRE_GRAHA: Record<IdGraha, string> = { surya: "Surya (Sol)", chandra: "Chandra (Luna)", mangal: "Mangal (Marte)", budh: "Budh (Mercurio)", guru: "Guru (Júpiter)", shukra: "Shukra (Venus)", shani: "Shani (Saturno)", rahu: "Rahu", ketu: "Ketu" };
const RASHI_ES = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];
/** Casas del gochar desde la Luna que la tradición considera favorables para cada graha (Phaladeepika, simplificado). */
const FAVORABLES: Record<IdGraha, number[]> = {
  surya: [3, 6, 10, 11], chandra: [1, 3, 6, 7, 10, 11], mangal: [3, 6, 11], budh: [2, 4, 6, 8, 10, 11], guru: [2, 5, 7, 9, 11],
  shukra: [1, 2, 3, 4, 5, 8, 9, 11, 12], shani: [3, 6, 11], rahu: [3, 6, 11], ketu: [3, 6, 11],
};

export function favorable(g: GrahaGochar) {
  return FAVORABLES[g.id].includes(g.casa);
}

/** Resumen del día para el modelo: el gochar desde el rashi y el panchang. */
export function resumenGochar(rashi: number, gochar: GrahaGochar[], p: Panchang) {
  const lineas = gochar.map((g) => `- ${NOMBRE_GRAHA[g.id]} en ${RASHI_ES[g.rashi]}${g.retrogrado && g.id !== "rahu" && g.id !== "ketu" ? " (vakri, retrógrado)" : ""}: casa ${g.casa} desde la Luna (${TEMA_CASA[g.casa - 1]}), ${favorable(g) ? "tránsito favorable" : "tránsito que pide cuidado"}.`);
  const tithi = p.paksha === "shukla" ? p.tithi : p.tithi - 15;
  return [
    `Gochar del día para el rashi lunar ${RASHI_ES[rashi]} (las casas se cuentan desde ese rashi). Panchang: tithi ${tithi} de ${p.paksha === "shukla" ? "Shukla paksha (Luna creciente)" : "Krishna paksha (Luna menguante)"}, la Luna en el nakshatra número ${p.nakshatra + 1}, regente del día ${NOMBRE_GRAHA[SENOR_VARA[p.vara]]}.`,
    ...lineas,
  ].join("\n");
}
