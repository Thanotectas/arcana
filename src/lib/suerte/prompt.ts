import "server-only";
import { manualSuerte } from "@/lib/conocimiento";
import type { ImagenEntrada, OpcionesTexto } from "@/lib/ia";
import { datoDeUsuario } from "@/lib/seguridad";
import { separarSuerte } from "./anexo";
import { SUERTE, suerteCompleta, type EntradaSuerte, type ResultadoSuerte } from "./oferta";

const TRADICION =
  `Lectura del huevo de Año Nuevo: la suerte de esta persona para el ${SUERTE.anio}. El manual de esta práctica manda sobre cualquier otra costumbre. ` +
  "No es una limpia: no uses las palabras limpia, limpiar, cargas, malas energías, energía pesada, envidia, daño, protección contra alguien ni nada parecido, tampoco para negarlas. " +
  "Nunca anuncies enfermedad, muerte, luto, accidentes, embarazos ni desgracias, y nunca prometas dinero, premios, pareja o trabajo. Si algo del vaso parece feo, se lee como consejo. " +
  "Mira la foto con detalle antes de escribir y nombra solo lo que de verdad se ve, con su lugar en el vaso. No inventes figuras. Voz cálida y alegre de mañana de Año Nuevo, con frases cortas. Sin emojis y sin rayas largas.";

const FORMATO_ANEXO =
  '```json\n{"legible":true,"senales":[{"tipo":"figura","nombre":"(a qué se parece y dónde está)","x":50,"y":50,"sentido":""}]}\n```\n' +
  "tipo: yema, burbujas, hilos, clara o figura; nombre: de 3 a 8 palabras tuyas, en lugar de lo que va entre paréntesis; x e y: porcentajes enteros (0 a 100) sobre el ancho y el alto de la foto principal, en el centro de lo que nombras. No expliques el bloque.";

function resumen(e: EntradaSuerte, extras: number) {
  const pregunta = datoDeUsuario(e.pregunta, 300);
  return [
    "Foto adjunta: el vaso con agua donde la persona rompió un huevo (entero o solo la clara) a las doce de la noche del 31 de diciembre.",
    ...(extras ? [`Van ${extras} foto(s) más del mismo vaso desde otro ángulo.`] : []),
    ...(pregunta ? [`Lo que la persona quiere saber de su año: ${pregunta}`] : []),
  ].join("\n");
}

/** El pedido para el modelo: primero la muestra (corta, sin pagar) y, cuando la orden queda aprobada, el resto. */
export function promptSuerte(e: EntradaSuerte, r: ResultadoSuerte, imagenes: ImagenEntrada[], extras: number): { usuario: string; sistemaExtra: string; opciones: OpcionesTexto } {
  // La página está en español y la lectura también, aunque el teléfono de la persona esté en otro idioma.
  const comun = { idioma: "es", imagenes, nivel: "premium", conocimiento: manualSuerte() } satisfies OpcionesTexto;

  if (!suerteCompleta({ entrada: e })) {
    return {
      usuario:
        `Escribe solo la primera parte de la lectura de este vaso.\n\n${resumen(e, extras)}\n\n` +
        "Estructura: ## Lo que se formó en tu vaso (de 60 a 90 palabras: lo que de verdad se ve, con su lugar: arriba, en la mitad, al fondo, a la izquierda o a la derecha; que la persona lo encuentre en su foto), " +
        `## Lo primero que dice tu ${SUERTE.anio} (de 70 a 100 palabras: la figura que mejor se reconoce o, si no hay ninguna clara, la señal más nítida, como las burbujas o un hilo largo; su sentido y lo que anuncia para el año, con un consejo concreto). ` +
        "Si la persona preguntó algo, acerca esta figura a ese tema sin forzar su sentido. No leas las demás figuras: quedan para la lectura completa. No menciones pagos, precios ni que falta una parte, y no cierres con una despedida.\n\n" +
        "Al final añade un bloque de código con este formato exacto y nada más dentro:\n" +
        FORMATO_ANEXO +
        " Pon entre 3 y 7 entradas: primero la figura que leíste, con su sentido en 3 a 6 palabras, y luego las demás figuras o señales que sí distingues, con sentido vacío. " +
        "Si la foto no muestra un vaso con huevo o clara en agua, o está tan oscura o movida que no se distingue nada, no leas nada: escribe solo dos frases amables que digan qué pasó y cómo tomar la foto (de lado, a la altura del agua, con luz detrás o al lado) y pon legible en false y la lista vacía.",
      sistemaExtra: TRADICION,
      opciones: { ...comun, effort: "medium", maxTokens: 2200 },
    };
  }

  const muestra = separarSuerte(r.muestra ?? "");
  const lista = muestra.marcas.map((m, i) => `${i + 1}. [${m.tipo}] ${m.nombre} (x ${Math.round(m.x)}, y ${Math.round(m.y)})`).join("\n");
  return {
    usuario:
      `Continúa la lectura de este vaso hasta completarla.\n\n${resumen(e, extras)}\n\n` +
      `La persona ya leyó esta primera parte, escrita por ti:\n"""\n${muestra.cuerpo}\n"""\n\n` +
      `Lo que ya señalaste en la foto:\n${lista || "(nada todavía)"}\n\n` +
      "Sigue desde ahí sin saludar, sin repetir esa parte y sin contradecirla. " +
      "Estructura: ## Las otras figuras (cada una de las señaladas que falta por leer, en un párrafo corto que empieza con su nombre en negrita: dónde está, a qué se parece, lo que cuenta la tradición o por qué se lee así), " +
      "## Amor, ## Trabajo, ## Dinero, ## Viajes, ## Casa y familia (en cada una, de 45 a 75 palabras: qué se anuncia, qué figura o qué parte del vaso lo dice y un consejo; si ninguna figura toca ese tema, dilo y da el consejo), " +
      `## Tu ${SUERTE.anio} por meses (tres párrafos cortos que empiezan en negrita con **Enero a abril**, **Mayo a agosto** y **Septiembre a diciembre**, según lo que hay arriba, en la mitad y abajo del vaso, cada uno con un consejo), ` +
      (datoDeUsuario(e.pregunta, 300) ? "## Lo que preguntaste (contéstala de frente con lo que muestra el vaso), " : "") +
      `## Un gesto para empezar el ${SUERTE.anio} (algo sencillo para hoy: botar el agua, lavar el vaso y escribir una intención; que no suene a limpia), ## En una frase (la suerte de su año en una sola frase para recordar). ` +
      "Usa el nombre de la persona una o dos veces si lo conoces. Extensión: 750 a 950 palabras.\n\n" +
      "Al final añade un bloque de código con este formato exacto y nada más dentro:\n" +
      '```json\n{"legible":true,"senales":[{"tipo":"","nombre":"","x":50,"y":50,"sentido":""}]}\n```\n' +
      "Copia las entradas de la lista en el mismo orden, con el mismo tipo, nombre y lugar, y escribe en cada una su sentido en 3 a 6 palabras. No expliques el bloque.",
    sistemaExtra: TRADICION,
    opciones: { ...comun, effort: "medium", maxTokens: 5000 },
  };
}

/** Lo que se guarda y se muestra al terminar la completa: la primera parte (sin su anexo) y su continuación. */
export const prefijoSuerte = (r: ResultadoSuerte) => {
  const { cuerpo } = separarSuerte(r.muestra ?? "");
  return cuerpo ? `${cuerpo}\n\n` : "";
};
