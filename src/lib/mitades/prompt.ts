import type { Prompt } from "@/lib/lecturas/prompts";
import { NOMBRE_DIMENSION, describirPlanetas } from "@/lib/astro/compatibilidad";
import { TRADICION_ABJAD } from "@/lib/abjad/prompt";
import { datoDeUsuario } from "@/lib/seguridad";
import { amigosComunes, unir, type Dimension } from "./calculo";
import { nombreElementoAr, nombreGraha } from "./contenido";
import type { Mitad, Par, Relacion } from "./tipos";

/** Lo que Sibila sabe del vínculo. «especial» no se nombra: el mensaje lo leen los dos y solo uno lo eligió. */
const VINCULO: Record<Relacion, string> = {
  pareja: "Son pareja.",
  especial: "Son dos personas. No sabes qué vínculo tienen: no lo supongas, no hables de romance ni de amistad y no digas que no lo sabes.",
  amistad: "Tienen una amistad. Nada de romance ni de atracción.",
  familia: "Son familia. Nada de romance ni de atracción.",
};

const NOMBRES: Record<Dimension, string> = {
  esencia: NOMBRE_DIMENSION.esencia.nombre,
  emociones: NOMBRE_DIMENSION.emociones.nombre,
  atraccion: NOMBRE_DIMENSION.atraccion.nombre,
  comunicacion: NOMBRE_DIMENSION.comunicacion.nombre,
  ritmo: "Ritmo (Marte y Marte)",
};

function describir(m: Mitad): string {
  const nombre = datoDeUsuario(m.nombre, 24);
  if (m.metodo === "cielo") return `${describirPlanetas(nombre, m.planetas)} (sin hora de nacimiento: no hay ascendente ni casas)`;
  if (m.metodo === "letras") return `${nombre}: escrito ${m.escritura}, valor abjad ${m.total}, raíz ${m.raiz}, letra inicial ${m.inicial} (${nombreElementoAr(m.elementoInicial)}), elemento dominante ${nombreElementoAr(m.dominante)}`;
  return `${nombre}: Mulank ${m.mulank} (${nombreGraha(m.mulank)}), Bhagyank ${m.bhagyank} (${nombreGraha(m.bhagyank)})`;
}

export function promptMitades(par: Par): Prompt {
  if (!par.b) throw new Error("[mitades] el par no está completo");
  const u = unir(par.a, par.b, par.relacion);
  const union =
    u?.metodo === "cielo"
      ? `Por afinidad de signos, lo que más fácil se les da: ${NOMBRES[u.fuerte]}. Lo que más paciencia pide: ${NOMBRES[u.paciencia]}.`
      : u?.metodo === "letras"
        ? `Se encuentran ${nombreElementoAr(u.elementos[0])} y ${nombreElementoAr(u.elementos[1])}.`
        : u
          ? `Los Mulank ${u.numeros[0]} y ${u.numeros[1]} son ${u.armonia === "amigos" ? "amigos" : u.armonia === "neutros" ? "neutros entre sí" : "de carácter distinto"}. Números amigos en común: ${amigosComunes(u.numeros[0], u.numeros[1]).join(", ") || "ninguno"}.`
          : "";
  const sistema = [
    "MENSAJE PARA DOS. Lo leen las dos personas, cada una en su teléfono, y las dos ven lo mismo. Háblales a las dos a la vez, en plural, y nómbralas por su nombre cuando digas algo de una sola.",
    VINCULO[par.relacion],
    "Reglas de este mensaje, que mandan sobre las generales:",
    "- No digas ni insinúes si deben estar juntos, seguir, casarse, alejarse o terminar. Eso lo deciden ellos.",
    "- No afirmes qué siente, piensa o esconde ninguno. No hables de infidelidades, celos fundados, terceros ni secretos.",
    "- Nada de miedo ni de malos augurios. Lo difícil se dice claro, con salida y repartido entre los dos: nunca es culpa de uno.",
    "- Todo es tendencia («se nota», «suele», «es probable»). Los plazos, amplios. Sin porcentajes ni puntajes.",
    "- No supongas si son hombre o mujer. Usa sus nombres o construcciones neutras.",
    "- No menciones ventas, créditos, otras lecturas ni que falta información.",
    par.a.metodo === "letras" ? `- Tradición: ${TRADICION_ABJAD}\n- EXCEPCIÓN: aquí se permite poner lado a lado los elementos de los dos nombres, como reflexión sobre temperamentos. Sigue sin haber puntaje, veredicto, magia ni religión, y sin anuncios sobre el futuro: en lugar de lo que viene, una idea para estos días.` : "",
    par.a.metodo === "numeros" ? "- Tradición: Ank Jyotish. No prometas matrimonio ni digas que no conviene; nada de doshas, remedios, piedras ni rituales." : "",
  ]
    .filter(Boolean)
    .join("\n");
  return {
    usuario:
      `Escríbeles a los dos.\n\n${describir(par.a)}.\n${describir(par.b)}.\n${union}\n\n` +
      "Empieza con una frase que solo les sirva a ellos dos: junta un detalle de cada uno. Después, tres partes con título ##, cada una de un párrafo: " +
      `lo que cada uno le da al otro; dónde se cruzan los cables y qué hacer cuando pase, con un ejemplo cotidiano; y ${par.a.metodo === "letras" ? "una idea para estos días" : "lo que se perfila para los próximos meses"}. ` +
      "Los títulos, cortos y con sus nombres si cabe. Termina con una pregunta para que se la contesten entre ellos esta noche. Extensión total: 260 a 340 palabras. Frases cortas, sin guiones largos.",
    sistemaExtra: sistema,
    opciones: { idioma: par.idioma, effort: "low", maxTokens: 2400, funcion: "Dos mitades" },
  };
}
