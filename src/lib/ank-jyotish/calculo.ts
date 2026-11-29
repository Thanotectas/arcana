/**
 * Ank Jyotish (numerología india): Mulank (número del día de nacimiento), Bhagyank (número del destino, toda la fecha)
 * y Namank (número del nombre, con los valores caldeos que se usan en la India). Cada número 1-9 tiene su graha.
 */

export type Numero = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Graha = "surya" | "chandra" | "guru" | "rahu" | "budh" | "shukra" | "ketu" | "shani" | "mangal";
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

/** El graha (planeta) de cada número, como en la tradición india. */
export const GRAHA_NUMERO: Record<Numero, Graha> = { 1: "surya", 2: "chandra", 3: "guru", 4: "rahu", 5: "budh", 6: "shukra", 7: "ketu", 8: "shani", 9: "mangal" };

/** Días favorables de cada número. */
export const DIAS_NUMERO: Record<Numero, DiaSemana[]> = { 1: [0, 1], 2: [1, 5], 3: [4, 2], 4: [6, 0], 5: [3, 5], 6: [5, 3], 7: [1, 0], 8: [6, 3], 9: [2, 4] };

/** Colores de cada número (clave de color; el nombre va en los textos) y su tono para pintarlo. */
export const COLORES_NUMERO: Record<Numero, { clave: string; hex: string }[]> = {
  1: [{ clave: "dorado", hex: "#e8b84a" }, { clave: "naranja", hex: "#f08a24" }],
  2: [{ clave: "blanco", hex: "#f5f1e6" }, { clave: "plateado", hex: "#c9ccd3" }],
  3: [{ clave: "amarillo", hex: "#f2d23c" }, { clave: "violeta", hex: "#9b6ee0" }],
  4: [{ clave: "azul", hex: "#4f7fd9" }, { clave: "gris", hex: "#8a8f99" }],
  5: [{ clave: "verde", hex: "#3fae6a" }, { clave: "turquesa", hex: "#35b7b0" }],
  6: [{ clave: "rosa", hex: "#ec8fb5" }, { clave: "blanco", hex: "#f5f1e6" }],
  7: [{ clave: "verdeClaro", hex: "#9bd58c" }, { clave: "blanco", hex: "#f5f1e6" }],
  8: [{ clave: "azulOscuro", hex: "#2c3f86" }, { clave: "negro", hex: "#26222e" }],
  9: [{ clave: "rojo", hex: "#d9443b" }, { clave: "coral", hex: "#f2785c" }],
};

/** Números amigos de cada número (armonía entre Mulank y Bhagyank). */
export const AMIGOS: Record<Numero, Numero[]> = { 1: [1, 2, 3, 9], 2: [1, 2, 3, 5], 3: [1, 2, 3, 9], 4: [1, 5, 6, 7], 5: [1, 4, 5, 6], 6: [4, 5, 6, 8], 7: [1, 4, 5, 6], 8: [4, 5, 6, 8], 9: [1, 2, 3, 9] };

/** Valores caldeos de las letras (los que usa la numerología india para el nombre escrito en letras latinas). */
const CALDEO: Record<string, number> = {
  a: 1, i: 1, j: 1, q: 1, y: 1,
  b: 2, k: 2, r: 2,
  c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4,
  e: 5, h: 5, n: 5, x: 5,
  u: 6, v: 6, w: 6,
  o: 7, z: 7,
  f: 8, p: 8,
};

/** Reduce a un dígito del 1 al 9 sumando las cifras. */
export function reducir(n: number): Numero {
  let x = Math.abs(Math.trunc(n));
  while (x > 9) x = String(x).split("").reduce((s, d) => s + Number(d), 0);
  return (x === 0 ? 9 : x) as Numero;
}

/** Mulank: el día de nacimiento reducido (el 29 → 2+9 = 11 → 2). */
export function mulank(dia: number): Numero {
  return reducir(dia);
}

/** Bhagyank: todas las cifras de la fecha (día, mes y año) sumadas y reducidas. */
export function bhagyank(fecha: string): Numero {
  return reducir(fecha.replace(/\D/g, "").split("").reduce((s, d) => s + Number(d), 0));
}

/** Namank: suma caldea de las letras latinas del nombre (sin tildes); null si no tiene letras que contar. */
export function namank(nombre: string): { numero: Numero; total: number } | null {
  const letras = nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
  if (!letras) return null;
  const total = [...letras].reduce((s, l) => s + (CALDEO[l] ?? 0), 0);
  return { numero: reducir(total), total };
}

/** Armonía entre dos números: amigos, neutros o en tensión. */
export function armonia(a: Numero, b: Numero): "amigos" | "neutros" | "tension" {
  if (AMIGOS[a].includes(b) && AMIGOS[b].includes(a)) return "amigos";
  if (AMIGOS[a].includes(b) || AMIGOS[b].includes(a)) return "neutros";
  return "tension";
}

export function fechaValida(f: string, hoy: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(f) && f >= "1900-01-01" && f <= hoy && !Number.isNaN(Date.parse(`${f}T12:00:00Z`));
}

export interface ResultadoAnk {
  mulank: Numero;
  bhagyank: Numero;
  namank: { numero: Numero; total: number } | null;
  armonia: ReturnType<typeof armonia>;
  /** Números de la suerte: el Mulank, el Bhagyank y sus amigos comunes. */
  suerte: Numero[];
}

export function calcularAnk(fecha: string, nombre = ""): ResultadoAnk {
  const m = mulank(Number(fecha.slice(8, 10)));
  const b = bhagyank(fecha);
  const comunes = AMIGOS[m].filter((n) => AMIGOS[b].includes(n));
  const suerte = [...new Set<Numero>([m, b, ...comunes])].slice(0, 4);
  return { mulank: m, bhagyank: b, namank: namank(nombre), armonia: armonia(m, b), suerte };
}
