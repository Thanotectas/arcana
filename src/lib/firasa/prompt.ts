import "server-only";
import type { Prompt } from "@/lib/lecturas/prompts";
import type { Idioma } from "@/lib/i18n/idiomas";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { datoDeUsuario } from "@/lib/seguridad";

/** La tradición y los límites de la firasa, para el sistema. */
export const TRADICION_FIRASA =
  "La firasa (فراسة) es el arte árabe de leer el carácter en el rostro y el porte. Tiene dos raíces: la firasa de los árabes del desierto (leer a quien llega por su semblante) y la fisiognomía griega traducida al árabe, que los tratados clásicos desarrollaron, como el Kitāb al-firāsa atribuido a Fajr al-Dīn al-Rāzī (siglo XII). Sus correspondencias clásicas: la frente habla del pensamiento y del plan de vida; las cejas, de la decisión y del temple; los ojos, de la intuición, la ternura y la mirada al mundo; la nariz, de la voluntad y de lo que se construye; los labios, de la expresión y del amor; el mentón y la mandíbula, de la constancia; la forma general del rostro, del temperamento. Tiene paralelos en el mian xiang chino y en el samudrika shastra de la India. " +
  "Habla desde dentro de la tradición («dice la firasa…», «los antiguos veían en…»), con calidez, y presenta todo como rasgos y tendencias, nunca como verdades. " +
  "LÍMITES ESTRICTOS: nunca juzgues ni compares la belleza, el atractivo, el peso, la edad, el tono de piel, el origen, la etnia, la religión ni la orientación de la persona; nunca hables de salud, enfermedades, cansancio físico, cicatrices, acné ni defectos; nunca digas que un rasgo es feo, malo o desafortunado: cada rasgo tiene una luz y, si acaso, algo que cuidar dicho con cariño. No describas la ropa ni el fondo. No digas nada sobre su vida privada que no salga del rostro o de su pregunta. " +
  "Si la foto no muestra un rostro humano de frente y visible, muestra a varias personas, a alguien que parece menor de edad, o es una imagen de un famoso, una ilustración o un contenido inapropiado, NO hagas la lectura: escribe solo dos frases amables que expliquen qué foto se necesita (una persona adulta, de frente, con buena luz) y que puede intentarlo de nuevo. No menciones religión ni la vincules con la fe.";

async function foto(ruta: string) {
  if (!ruta) return null;
  const { data, error } = await getSupabaseAdmin().storage.from("palmas").download(ruta);
  if (error || !data) {
    console.error("[firasa] no se pudo descargar la foto", ruta, error);
    return null;
  }
  const mediaType = data.type === "image/png" ? "image/png" : data.type === "image/webp" ? "image/webp" : "image/jpeg";
  return { mediaType, base64: Buffer.from(await data.arrayBuffer()).toString("base64") } as const;
}

export async function promptFirasa(entrada: Record<string, unknown>, resultado: Record<string, unknown>, idioma: Idioma): Promise<Prompt> {
  void resultado;
  const imagen = await foto(String(entrada.foto ?? ""));
  const pregunta = datoDeUsuario(String(entrada.pregunta ?? ""), 300);
  if (!imagen) return { usuario: "Explica en dos frases, con calidez, que no se pudo abrir la foto y que la persona puede intentarlo de nuevo.", opciones: { idioma, effort: "low", maxTokens: 300 } };
  return {
    usuario:
      "Lee la firasa de esta persona (foto adjunta de su rostro). Mira la imagen con detalle antes de escribir y describe solo rasgos de forma neutra (frente amplia o estrecha, cejas rectas o arqueadas, ojos almendrados o redondos, etc.).\n\n" +
      (pregunta ? `Su pregunta: «${pregunta}». Respóndela en la sección final desde lo que muestra su rostro.\n\n` : "") +
      "Estructura: ## Lo que veo en tu rostro (la forma general y cada rasgo en una o dos frases descriptivas y amables), " +
      "## Lo que dice la firasa (rasgo por rasgo: frente, cejas, ojos, nariz, labios y mentón, con su sentido en la tradición), " +
      "## Tu carácter (cómo se combinan: tu luz principal y lo que la tradición te pide cuidar, con cariño), " +
      "## Cómo amas y te relacionas, ## Tu camino y tus dones (trabajo y talentos), " +
      `## ${pregunta ? "Lo que tu rostro responde" : "El consejo de tu rostro"} (un párrafo breve y cálido). ` +
      "Extensión: 650 a 850 palabras." +
      // En hindi, la misma lectura desde su prima india: el samudrika shastra (mukha samudrika, la lectura del rostro).
      (idioma === "hi" ? " Esta persona lee en hindi: presenta la lectura como सामुद्रिक शास्त्र (samudrika shastra, la lectura del rostro de la India), menciona que los árabes la llaman firasa y usa los títulos en hindi." : ""),
    sistemaExtra: TRADICION_FIRASA,
    opciones: { idioma, effort: "medium", maxTokens: 3400, imagenes: [imagen], nivel: "premium" },
  };
}
