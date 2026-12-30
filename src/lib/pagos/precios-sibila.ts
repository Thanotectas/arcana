import { BONO_PRIMERA_COMPRA, formatoCOP, formatoUSD, PAQUETE_CIRCULO, PAQUETE_PRUEBA, PAQUETE_SUELTA, PAQUETES, type Paquete } from "@/lib/creditos";
import { playVende } from "@/lib/marca/play";
import type { Idioma } from "@/lib/i18n/idiomas";
import { precioUSDPara } from "./paridad";
import { convieneSuelta, esGolfo, mercadoSuelta, sinPaypal } from "./suelta-reglas";

/**
 * Los precios que Sibila puede decir en sus chats (burbuja de la página, cuenta, Telegram y mensajes), calculados con las
 * mismas funciones que cobran. Antes recibía una tabla con decenas de monedas y la instrucción de convertir: el 29 dic 2026
 * dijo «unos $321 MXN» por una carta astral que cuesta US$1.49. Ahora recibe la cifra hecha y no convierte ni suma. Puro.
 */
export interface DatosPrecio {
  /** País desde el que se conecta (Vercel): el que decide el cobro. Sin él (Telegram, mensajes), van los generales. */
  pais: string | null;
  /** Idioma en que usa Arcana; sin él no se ofrece la lectura suelta. */
  idioma: Idioma | null;
  dolares: boolean;
  play: boolean;
  /** Fila ajustes.oferta_suelta: «ar,es», «golfo». */
  suelta: string;
  /** La oferta de fundadores del Círculo, si está vigente. */
  fundadores?: { precioCOP: number; precioUSDCentavos: number; texto: string } | null;
}

const nombreEs = (codigo: string) => {
  try {
    return new Intl.DisplayNames(["es"], { type: "region" }).of(codigo) ?? codigo;
  } catch {
    return codigo;
  }
};

export function lineasPrecio(d: DatosPrecio): string[] {
  const pais = d.pais?.toUpperCase() || null;
  const enPesos = pais === "CO" || !d.dolares;
  const usd = (p: { precioUSDCentavos: number }) => precioUSDPara(p.precioUSDCentavos, pais);
  const cifra = (p: { precioCOP: number; precioUSDCentavos: number }) =>
    enPesos ? `${formatoCOP(p.precioCOP)} COP` : pais ? `${formatoUSD(usd(p))} USD` : `${formatoUSD(p.precioUSDCentavos)} USD (en Colombia, ${formatoCOP(p.precioCOP)} COP)`;
  const mercado = mercadoSuelta(d.idioma);
  const valores = d.suelta.split(",");
  const conSuelta =
    mercado !== null && valores.includes(mercado) && (!pais || !esGolfo(pais) || valores.includes("golfo")) &&
    convieneSuelta({ pais: pais ?? "", pagaConPaypal: !enPesos, suelta: enPesos ? PAQUETE_SUELTA.precioCOP : usd(PAQUETE_SUELTA), inicial: enPesos ? PAQUETES[0].precioCOP : usd(PAQUETES[0]) });
  const primera = conSuelta ? PAQUETE_SUELTA : PAQUETES[0];
  const bloqueado = Boolean(pais && !enPesos && sinPaypal(pais));
  const linea = (p: Paquete) => `${p.nombre} (${p.creditos} crédito${p.creditos === 1 ? "" : "s"}${p.id === "circulo" ? " y 30 días de Círculo" : ""}): ${cifra(p)}`;

  const L: string[] = [];
  if (bloqueado) {
    L.push(`PRECIO: desde el país de esta persona no funciona PayPal, que es como se paga en la página. Dilo con claridad y no le des cifras ni la mandes a pagar en la página. ${d.play && playVende(pais) ? "Si tiene Android, puede comprar en la app de Arcana en Google Play, donde ve el precio antes de pagar." : "Por ahora no tiene cómo comprar."} Lo gratis sí le funciona: los 3 créditos de bienvenida, la carta del día y el horóscopo.`);
    return L.map((l) => `- ${l}`);
  }
  L.push(`PRECIO de UNA lectura completa (cualquiera de hasta 5 créditos: la carta astral, el nombre completo, el huevo, el café, el tarot…): ${cifra(primera)} en la primera compra, un solo pago, sin suscripción. Es lo que respondes cuando pregunta cuánto cuesta una lectura: el nombre de la lectura y esta cifra.${conSuelta ? "" : ` Es el paquete ${PAQUETES[0].nombre}.`}`);
  L.push("PRECIO gratis: con los 3 créditos de bienvenida, la primera lectura completa de hasta 3 créditos sale gratis (la carta astral, de 5, no cabe).");
  L.push(`PRECIO de los paquetes (en /creditos, con la cuenta abierta; solo si pregunta por varias lecturas, por paquetes o por el Círculo): ${[...PAQUETES, PAQUETE_CIRCULO, PAQUETE_PRUEBA].map(linea).join(" · ")}. La primera compra de un paquete trae ${BONO_PRIMERA_COMPRA} créditos de regalo.`);
  if (d.fundadores) L.push(`PRECIO de la oferta de fundadores: ${d.fundadores.texto} por ${cifra(d.fundadores)}.`);
  L.push(
    pais
      ? `PRECIO, cómo se dice: da la cifra tal como está aquí, con su moneda. No la conviertas a otra moneda, no la redondees, no sumes ni calcules «por crédito». Son los de ${nombreEs(pais)}, desde donde se conecta: si dice que vive ahí, no añadas nada sobre el país. Si dice que vive en otro, dale igual la cifra, nunca te la guardes, y añade en media frase que en su país puede cambiar un poco y que la ve antes de pagar. Nunca digas que se cobra en otra moneda.`
      : "PRECIO, cómo se dice: da la cifra tal como está aquí, con su moneda. No la conviertas, no la redondees ni calcules «por crédito». Es la general y en algunos países cambia: dilo en media frase, y que la ve en /creditos antes de pagar. No adivines el país por su forma de hablar.",
  );
  L.push(
    enPesos
      ? "PRECIO, cómo se paga: con Bold, en pesos colombianos: Nequi, PSE o tarjeta de crédito o débito."
      : `PRECIO, cómo se paga: con PayPal, en dólares${pais ? "" : " (en Colombia, con Bold: Nequi, PSE o tarjeta)"}.${d.play && (!pais || playVende(pais)) ? " En Android también se compra en la app de Arcana en Google Play, que tiene su propio precio." : ""} Los créditos llegan solos al aprobarse el pago; si no aparecen en unos minutos, que escriba y una persona lo revisa.`,
  );
  return L.map((l) => `- ${l}`);
}
