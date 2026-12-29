import "server-only";
import type { Prompt } from "@/lib/lecturas/prompts";
import type { Idioma } from "@/lib/i18n/idiomas";
import { datoDeUsuario } from "@/lib/seguridad";
import { FOCOS, TEXTOS_RITUAL, esRitualFoto, type RitualFoto } from "./textos";

const TRADICION: Record<RitualFoto, string> = {
  prosperidad:
    "Ritual popular latinoamericano de prosperidad: vela verde, monedas, canela y a veces laurel o arroz; el verde es el dinero que crece y el jueves es el día de Júpiter, el planeta de la expansión. Se acompaña con acciones concretas (ordenar cuentas, ahorrar, cobrar lo pendiente, dar el paso en el negocio).",
  trabajo:
    "Ritual popular latinoamericano para el trabajo y los caminos: vela amarilla, hojas de laurel (el logro), cinta naranja (abrir caminos); el domingo es el día del Sol (brillo, confianza, visibilidad). Se acompaña con acciones reales (enviar la hoja de vida, preparar la entrevista, pedir la conversación pendiente, mostrar el trabajo hecho).",
  amor:
    "Ritual popular latinoamericano para abrir los caminos del amor: vela rosa, pétalos de rosa, a veces miel o canela, y un lazo rosa; la rosa es el corazón que se abre y el viernes es el día de Venus, el amor y la belleza. Es un ritual para atraer el amor hacia la persona (que llegue alguien nuevo, que alguien especial se fije, brillar y atraer), con toda la ilusión y el encanto del rito; se acompaña abriéndose de verdad (salir, aceptar invitaciones, dejarse ver, cuidarse).",
  mensaje:
    "Ritual popular del mensaje para una conversación pendiente: vela blanca, cinta azul, una pluma y una carta que se escribe y no se envía; Mercurio es el mensajero y el miércoles su día, el de las palabras, las cartas y los reencuentros. Es para que se abra el contacto, se arreglen las cosas o se aclare lo que la otra persona siente, con la ilusión del rito pero respetando su libertad: abre la puerta, no fuerza a nadie. Se acompaña con un gesto real (dar el primer paso con un mensaje sencillo si se siente, o esperar en calma).",
  abundancia:
    "Ritual popular latinoamericano de abundancia: vela dorada, trigo, arroz y a veces canela o miel; el dorado es la cosecha, el trigo y el arroz la mesa llena, y la luna creciente acompaña lo que se quiere ver crecer. Empieza por la gratitud y se acompaña con un gesto de generosidad.",
};

const LIMITES =
  "Escribe con la magia, la ilusión y la esperanza propias de un rito esotérico: la persona viene con expectativas y merece sentir que su ritual tiene fuerza. Preséntalo como un ritual simbólico de intención que acompaña el esfuerzo de la persona: nunca prometas dinero, empleo, ventas ni resultados, ni des cifras o fechas de éxito. Nada de apuestas, loterías, inversiones ni consejos financieros concretos; nada de salud. Sin religión, santos ni oraciones. No describas la foto ni a la persona.";

const FOCOS_TEXTO: Record<string, string> = {
  dinero: "más dinero y estabilidad", negocio: "que crezca su negocio", deudas: "salir de deudas",
  empleo: "conseguir trabajo", entrevista: "una entrevista o un proyecto", crecer: "crecer donde está",
  gratitud: "gratitud y plenitud", hogar: "abundancia en su hogar", nuevo: "empezar un ciclo nuevo con abundancia",
  llegar: "que llegue un amor nuevo", especial: "atraer a alguien especial", brillo: "brillar y atraer miradas",
  mensaje: "que llegue el mensaje de esa persona y se abra la conversación", reconciliar: "arreglar las cosas con esa persona", claridad: "saber qué siente esa persona",
};

export function promptRitualFoto(entrada: Record<string, unknown>, resultado: Record<string, unknown>, idioma: Idioma): Prompt {
  const ritual: RitualFoto = esRitualFoto(entrada.ritual) ? entrada.ritual : "prosperidad";
  const foco = FOCOS[ritual].includes(String(entrada.foco)) ? String(entrada.foco) : FOCOS[ritual][0];
  const ti = TEXTOS_RITUAL[ritual][idioma].imagen;
  const frase = ti.frases[Number(entrada.frase) || 0] ?? ti.frases[0];
  const nombre = datoDeUsuario(String(entrada.nombre ?? ""), 28);
  const color = { prosperidad: "verde", trabajo: "amarilla (y una cinta naranja)", abundancia: "dorada", amor: "rosa (con pétalos de rosa)", mensaje: "blanca (con una cinta azul y la carta escrita que no se envía)" }[ritual];
  return {
    usuario:
      `Prepara el ${TEXTOS_RITUAL[ritual].es.imagen.titulo.toLowerCase()} de esta persona${nombre ? ` (${nombre})` : ""}. Lo que pide: ${FOCOS_TEXTO[foco]}. ` +
      `Frase del lazo: «${frase.join(" ")}». Su cita: ${String(resultado.fecha ?? "")}. Ya tiene la imagen del ritual con su foto; no la describas.\n\n` +
      "Estructura: ## El sentido de tu ritual (qué simbolizan los elementos y el día, unido a lo que pide; un párrafo), " +
      `## Cómo hacerlo el día de tu cita (pasos numerados y sencillos con una vela ${color}, los elementos del ritual que tenga a mano, la imagen en el celular o impresa, decir la frase del lazo tres veces, anudar la cinta y apagar la vela sin soplar), ` +
      "## Lo que acompaña al ritual (tres acciones reales y concretas para esa semana, ligadas a lo que pide), " +
      "## Una palabra de Sibila (dos frases cálidas). Extensión: 380 a 520 palabras. Escribe la frase del lazo tal como está, en el idioma de la persona.",
    sistemaExtra: `${TRADICION[ritual]} ${LIMITES}`,
    opciones: { idioma, effort: "low", maxTokens: 1800 },
  };
}
