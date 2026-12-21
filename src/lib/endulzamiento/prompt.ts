import "server-only";
import type { Prompt } from "@/lib/lecturas/prompts";
import type { Idioma } from "@/lib/i18n/idiomas";
import { datoDeUsuario } from "@/lib/seguridad";
import { TEXTOS_ENDULZAMIENTO, esIntencionEndulzamiento } from "./textos";

/** La tradición y los límites del endulzamiento, para el sistema. */
export const TRADICION_ENDULZAMIENTO =
  "El endulzamiento es un ritual popular latinoamericano de intención amorosa: la miel simboliza la dulzura que se pide para una relación («como la miel es dulce, así sea nuestro amor»); la foto hace de testigo, el lazo o la cinta roja simboliza la unión, la vela rosada acompaña la intención y el viernes es el día de Venus. Canela, azúcar y pétalos de rosa son añadidos habituales. " +
  "Preséntalo siempre como un ritual simbólico de intención y autocuidado de la relación, para el bien de las dos personas: nunca prometas resultados ni digas que hará que alguien vuelva, se enamore u obedezca. Nunca lo plantees como un amarre ni para dominar, controlar o torcer la voluntad de otra persona; si la intención parece ir por ahí, orienta con cariño hacia la libertad de ambos y el amor propio. " +
  "Sin religión ni santos ni oraciones: es un gesto simbólico. Nada de salud, embarazo ni dinero. No describas la foto ni a las personas.";

export function promptEndulzamiento(entrada: Record<string, unknown>, resultado: Record<string, unknown>, idioma: Idioma): Prompt {
  const intencion = esIntencionEndulzamiento(entrada.intencion) ? entrada.intencion : "dulzura";
  const nombres = (Array.isArray(entrada.nombres) ? entrada.nombres : []).map((n) => datoDeUsuario(String(n), 28)).filter(Boolean);
  const t = TEXTOS_ENDULZAMIENTO[idioma].imagen;
  const frase = t.frases[Number(entrada.frase) || 0] ?? t.frases[0];
  const fecha = String(resultado.fecha ?? "");
  const intenciones = { dulzura: "más dulzura y paz en la relación", reconciliacion: "reconciliarse y volver a encontrarse con dulzura", armonia: "armonía entre las dos personas" } as const;
  return {
    usuario:
      `Prepara el endulzamiento de esta persona. Intención: ${intenciones[intencion]}. ` +
      (nombres.length ? `Nombres escritos en la imagen: ${nombres.join(" y ")}. ` : "No escribió nombres. ") +
      `Frase del lazo rojo: «${frase.join(" ")}». Cinta de la intención: ${t.cinta[intencion]}. Su cita: ${fecha} (viernes, día de Venus). ` +
      "Ya tiene la imagen del ritual (la foto en un óvalo dorado con miel, velas rosadas y el lazo rojo con la frase); no la describas.\n\n" +
      "Estructura: ## El sentido de tu endulzamiento (qué simbolizan la miel, el lazo rojo, la vela y el viernes, unido a su intención; un párrafo), " +
      "## Cómo hacerlo el día de tu cita (pasos numerados y sencillos: preparar una vela rosada, un poco de miel o azúcar y canela, una cinta roja; mirar la imagen o tenerla impresa; decir la frase del lazo tres veces en voz baja; anudar la cinta; dejar la vela encendida un rato con cuidado y apagarla sin soplar), " +
      "## Lo que acompaña al ritual (dos o tres gestos reales para la relación esa semana: una palabra amable, escuchar, un detalle), " +
      "## Una palabra de Sibila (dos frases cálidas). Extensión: 380 a 520 palabras. Escribe la frase del lazo tal como está, en el idioma de la persona.",
    sistemaExtra: TRADICION_ENDULZAMIENTO,
    opciones: { idioma, effort: "low", maxTokens: 1800 },
  };
}
