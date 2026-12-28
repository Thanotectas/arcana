import "server-only";
import { randomInt } from "node:crypto";
import type { Idioma } from "@/lib/i18n/idiomas";
import { RUNAS } from "@/lib/oraculos/runas";
import { LENORMAND } from "@/lib/oraculos/lenormand";
import { BARAJA, TEMA_PALO, nombreCartaEspanola } from "@/lib/oraculos/baraja";
import { barajarConsulta, cartaParaVoz } from "@/lib/consulta";

/**
 * Los sistemas que la persona puede pedir en la consulta para «sacar» piezas: tarot, runas, Lenormand y baraja
 * española. Sibila usa el que la persona pide (si pide runas, saca runas). Cada pieza trae lo que se muestra
 * (nombre e imagen) y sus claves en español para que Sibila la lea.
 */
export type Sistema = "tarot" | "runas" | "lenormand" | "baraja";
export const SISTEMAS: Sistema[] = ["tarot", "runas", "lenormand", "baraja"];

export interface PiezaMazo {
  id: string;
  nombre: string;
  imagen: string;
  invertida: boolean;
  claves: string;
}

/** Marca del chat con la que Sibila muestra cada pieza (la de tarot es «CARTA:n», que va por la baraja de la consulta). */
export const MARCA_SISTEMA: Record<Exclude<Sistema, "tarot">, string> = { runas: "RUNA", lenormand: "LENORMAND", baraja: "ESPANOLA" };

export function esSistema(v: unknown): v is Sistema {
  return typeof v === "string" && (SISTEMAS as string[]).includes(v);
}

function barajar<T>(lista: readonly T[]) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Un mazo barajado del sistema pedido (las primeras `n` piezas), listo para elegir boca abajo. */
export function mazoPara(sistema: Sistema, idioma: Idioma, n = 12): PiezaMazo[] {
  if (sistema === "runas") {
    return barajar(RUNAS)
      .slice(0, n)
      .map((r) => {
        const invertida = Boolean(r.invertida) && randomInt(5) === 0;
        return {
          id: r.id,
          nombre: `${r.nombre} · ${r.significado[idioma] ?? r.significado.es}`,
          imagen: `/runas/${r.id}.webp`,
          invertida,
          claves: `runa ${r.nombre} (${r.significado.es})${invertida ? ", invertida" : ""}: ${invertida ? r.invertida : r.sentido}`,
        };
      });
  }
  if (sistema === "lenormand") {
    return barajar(LENORMAND)
      .slice(0, n)
      .map((c) => ({ id: c.id, nombre: c.nombre[idioma] ?? c.nombre.es, imagen: `/cartas/lenormand/${c.id}.webp`, invertida: false, claves: `Lenormand ${c.numero}, ${c.nombre.es}: ${c.sentido}` }));
  }
  if (sistema === "baraja") {
    return barajar(BARAJA)
      .slice(0, n)
      .map((c) => ({
        id: c.id,
        nombre: nombreCartaEspanola(c, idioma),
        imagen: `/cartas/espanola/${c.id}.webp`,
        invertida: false,
        claves: `baraja española, ${nombreCartaEspanola(c, "es")}: palo de ${c.palo} (${TEMA_PALO[c.palo]})`,
      }));
  }
  return barajarConsulta()
    .slice(0, n)
    .map((c) => cartaParaVoz(c, idioma))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ ...c, claves: `tarot, ${c.claves}` }));
}

/** Los cuatro mazos para una llamada o videollamada (el de tarot puede venir ya de la consulta). */
export function mazosParaLlamada(idioma: Idioma, tarot?: PiezaMazo[]) {
  return {
    tarot: tarot ?? mazoPara("tarot", idioma),
    runas: mazoPara("runas", idioma),
    lenormand: mazoPara("lenormand", idioma),
    baraja: mazoPara("baraja", idioma),
  };
}
