import type { MercadoMitades, Mitad } from "./tipos";

const leo: Mitad = { metodo: "cielo", nombre: "", planetas: { sol: "leo", luna: "leo", mercurio: "leo", venus: "leo", marte: "leo", lunaDudosa: false } };

/** La media moneda que adorna la portada y el aviso, antes de que haya una persona. */
export const MUESTRA: Record<MercadoMitades, Mitad> = {
  es: leo,
  tr: leo,
  ar: { metodo: "letras", nombre: "", escritura: "م", inicial: "م", elementoInicial: "fuego", dominante: "fuego", total: 40, raiz: 4 },
  hi: { metodo: "numeros", nombre: "", mulank: 6, bhagyank: 6 },
};
