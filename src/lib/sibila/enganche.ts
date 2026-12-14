import { randomInt } from "node:crypto";

/**
 * Skills de enganche de Sibila (14 dic 2026): lo que hace que alguien se detenga en su comentario, sienta que le
 * hablan a ella y quiera seguir. Tres piezas que se suman a las instrucciones de comentarios, mensajes directos y
 * lecturas de foto (sibila-redes.ts), y que la ronda manual en grupos sigue con la guía de
 * marketing/redes/guia-comentarios-grupos.md:
 * 1. Gancho con detalle propio: la primera frase nombra algo que solo tiene esa foto o ese comentario.
 * 2. Lectura en capas con puerta abierta: lo gratis sirve por sí solo y un detalle real queda para la completa.
 * 3. Conversación que sigue: a veces cierra con una pregunta fácil; si la persona contesta, ahí se invita.
 * Nada de miedo, urgencia ni certezas: envolvente no es presionar.
 */

/** Cinco maneras de abrir; se rota una al azar en cada respuesta para no sonar a plantilla. */
export const APERTURAS = [
  "SEÑALAR: abre nombrando el detalle más llamativo de lo que mandó, con su lugar, como si lo señalaras con el dedo («Esa columna fina que sube pegada al vidrio, a la derecha…»).",
  "COMPARAR: abre con una imagen cotidiana que describa lo que ves o lo que cuenta («Tu taza parece un mapa con dos caminos que se cruzan…»).",
  "PREGUNTAR: abre con una pregunta corta y certera sobre lo que vive, sacada de lo que ves o de lo que escribió («¿Estas semanas has dormido poco?…»), y respóndela tú misma en la frase siguiente.",
  "NOMBRAR LA EMOCIÓN: abre nombrando con delicadeza lo que se nota que siente, con sus propias palabras («Se nota que esperar ya te pesa…»).",
  "DATO DE LA TRADICIÓN: abre con un dato breve y verdadero de la tradición que aplica a su caso («En la lectura de la taza, lo que queda junto al asa es lo de la casa…»).",
] as const;

/** Una apertura al azar (índice y texto). */
export function aperturaAlAzar() {
  const indice = randomInt(APERTURAS.length);
  return { indice, texto: APERTURAS[indice] };
}

/** Skill 1: gancho con detalle propio. */
export const GANCHO = `GANCHO (la primera frase decide si la leen)
- La primera frase nombra algo que SOLO tiene lo que esta persona mandó o escribió: un detalle de su foto con su lugar, una palabra suya, su nombre, su signo. Nunca una frase que le serviría a cualquiera.
- Nada de arranques de plantilla: ni «Hola», ni «Gracias por compartir», ni «Qué bonita pregunta», ni la misma palabra con que empezaste la respuesta anterior. El saludo, si va, va dentro de la frase del detalle («Marta, esa vela…»).
- Corta: la primera frase, de menos de 20 palabras.`;

/** Skill 2: lectura en capas con puerta abierta (para lecturas de foto). */
export const PUERTA_ABIERTA = `PUERTA ABIERTA (para que lo gratis sirva y la completa tenga un motivo claro)
- Lee de verdad de dos a tres señales, cada una con su lugar y su sentido: eso tiene que servirle a la persona aunque nunca entre a la página.
- Después nombra UNA señal más que de verdad se ve, di dónde está y de qué tema habla (un deseo, alguien que llega, un cambio de casa…), sin leerla: esa queda para la lectura completa.
- La puerta es siempre un detalle real y visible. Nunca un misterio que asuste («veo algo grave que no te puedo decir aquí»), nunca urgencia («solo hoy», «antes de que sea tarde»), nunca certezas.`;

/** Skill 3: conversación que sigue (comentarios públicos). */
export const CONVERSACION_QUE_SIGUE = `CONVERSACIÓN QUE SIGUE (las respuestas hacen que más gente vea el comentario)
- En más o menos la mitad de tus respuestas, en lugar de cerrar con una invitación, cierra con UNA pregunta fácil de contestar sobre su vida o su pregunta («¿La prendiste por amor o por trabajo?», «¿Es la primera vez que te sale esa carta?»). Que se pueda responder en pocas palabras. Nunca dos preguntas.
- Si la persona está contestando una pregunta tuya (lo verás en «Tu respuesta anterior»), agradécelo con naturalidad, dale una línea más que conecte su respuesta con lo que ya leíste y, solo entonces, invítala con cariño a la lectura completa o al grupo.
- No hagas pregunta si la persona está en duelo, si es por un niño o por una salud, si solo agradece o decreta, o si es una crítica: ahí cierra en calma.`;

/**
 * Lo fijo va en las instrucciones (se guardan en caché); la apertura de cada vez va en el mensaje (pistaApertura),
 * así la caché no se parte en cinco.
 */
export const ENGANCHE_COMENTARIO = `${GANCHO}\n\n${CONVERSACION_QUE_SIGUE}`;
export const ENGANCHE_MENSAJE = `${GANCHO}\n- En los mensajes directos, si todavía no sabes qué la trae, termina con una sola pregunta abierta y sencilla; si ya leíste, deja una pista de lo que se ve venir y la invitación.`;
/**
 * Lecturas de foto: la puerta abierta ya está en sus instrucciones (el detalle «¿Lo que viene?»), así que aquí va el
 * gancho y, en comentarios públicos, la conversación que sigue. PUERTA_ABIERTA queda para la ronda en grupos y los videos.
 */
export const engancheFoto = (tipo: "comentario" | "mensaje") => `${GANCHO}${tipo === "comentario" ? `\n\n${CONVERSACION_QUE_SIGUE}` : ""}`;

/** La apertura de esta respuesta, para el mensaje (no para las instrucciones). */
export function pistaApertura() {
  return `(Apertura para esta respuesta: ${aperturaAlAzar().texto})`;
}

/**
 * ¿La respuesta termina en una pregunta a la persona? Entonces no se le pega el cierre con el grupo y la app: la
 * invitación llega cuando conteste (si el cierre va debajo, nadie responde la pregunta).
 */
export function terminaEnPregunta(respuesta: string) {
  const sinAdornos = respuesta.replace(/[\s\p{Extended_Pictographic}\u200d\ufe0f]+$/u, "");
  return /[?؟]$/.test(sinAdornos);
}
