import { jupiterAparente } from "../astro/efemerides";
import type { DatosNacimiento } from "../astro/carta";
import { ayanamsaLahiri } from "../herramientas/sideral";
import { calcularKundli, SENOR_RASHI, type IdGraha, type ManglikPersona } from "../vedica/calculo";
import { rashiSaturno } from "../vedica/sade-sati";
import { buscarVentanas, type VentanaBoda } from "./ventanas";

/** Años hacia adelante que se miran. */
export const ANIOS_BODA = 6;

export interface ResultadoBoda {
  version: 1;
  nombre: string;
  fechaCalculo: string;
  horaDesconocida: boolean;
  /** Rashi de la casa 1: el Lagna o, sin hora, la Luna. */
  rashi1: number;
  rashi7: number;
  senor7: IdGraha;
  /** Casa donde está el regente de la 7. */
  casaSenor7: number;
  en7: IdGraha[];
  rashiLuna: number;
  nakshatra: number;
  ventanas: VentanaBoda[];
  manglik: ManglikPersona;
}

export function rashiJupiter(fecha: Date) {
  return Math.floor((((jupiterAparente(fecha) - ayanamsaLahiri(fecha)) % 360) + 360) % 360 / 30);
}

export function calcularBoda(datos: DatosNacimiento, ahora: Date = new Date()): ResultadoBoda {
  const k = calcularKundli(datos, ahora);
  const rashi7 = (k.rashiCasa1 + 6) % 12;
  const senor7 = SENOR_RASHI[rashi7];
  const en7 = k.grahas.filter((g) => g.casa === 7).map((g) => g.id);
  return {
    version: 1,
    nombre: datos.nombre,
    fechaCalculo: ahora.toISOString(),
    horaDesconocida: datos.horaDesconocida,
    rashi1: k.rashiCasa1,
    rashi7,
    senor7,
    casaSenor7: k.grahas.find((g) => g.id === senor7)!.casa,
    en7,
    rashiLuna: k.luna.rashi,
    nakshatra: k.luna.nakshatra,
    ventanas: buscarVentanas({
      rashi1: k.rashiCasa1,
      rashiLuna: k.luna.rashi,
      senor1: SENOR_RASHI[k.rashiCasa1],
      senor7,
      en7,
      mahadashas: k.dasha.mahadashas,
      desde: ahora,
      meses: ANIOS_BODA * 12,
      sinHora: datos.horaDesconocida,
      rashiGuru: rashiJupiter,
      rashiShani: rashiSaturno,
    }),
    manglik: k.manglik,
  };
}
