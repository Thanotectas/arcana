import type { MarcaHuevo } from "@/lib/oraculos/huevo";
import { RESPUESTAS, TEMAS, type Familia, type Respuesta, type Tema } from "./segunda-textos";

/**
 * La segunda parte del huevo de Año Nuevo: qué figura le toca a cada vaso y qué día se abre. Sin dependencias de servidor.
 *
 * Es gratis, completa y sin IA. Se enciende con la fila `suerte_segunda` de ajustes, y el correo con `suerte_segunda_correo`.
 */
export const SEGUNDA = {
  /** El 15 de enero de 2027 la luna llega de verdad a su cuarto creciente (20:34 UTC). */
  dia: "2027-01-15",
  /** Los vasos leídos desde este día no alcanzan a esperar: se abren `espera` días después de su lectura. */
  desde: "2027-01-12",
  espera: 7,
  /** El correo sale el día en que se abre y, si algo falló, en los dos siguientes. */
  diasCorreo: 3,
} as const;

export const AJUSTE_SEGUNDA = "suerte_segunda";
export const AJUSTE_SEGUNDA_CORREO = "suerte_segunda_correo";
export const TIPO_CORREO_SEGUNDA = "suerte_segunda";

export const esTema = (v: unknown): v is Tema => (TEMAS as readonly unknown[]).includes(v);
export const esRespuesta = (v: unknown): v is Respuesta => (RESPUESTAS as readonly unknown[]).includes(v);

const sinTildes = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** En orden: gana la primera que aparezca en el nombre de la figura. Las uniones van antes que las burbujas y los hilos. */
const REGLAS: [Familia, RegExp][] = [
  ["barco", /\b(barco|barca|barquito|velero|navio|velas? de (un )?barco)/],
  ["union", /\b(iglesia|capilla|campanario|torres?|templo|parejas?|novi[oa]s?|boda|anillos?|dos (figuras|personas|siluetas|cuerpos|puntas)( \S+)? (juntas|unidas|abrazadas|que se tocan))/],
  ["casa", /\b(casas?|casita|techo|puertas?|ventanas?|castillo)\b/],
  ["corazon", /\bcoraz(on|ones|oncito)\b/],
  ["ave", /\b(aves?|pajar(o|ito)s?|avion|alas?|paloma|mariposa|aguila)\b/],
  ["estrella", /\b(estrellas?|estrellita|coronas?|llaves?|sol|luna)\b/],
  ["flor", /\b(flor(es)?|florecita|rosas?|ramas?|ramo|arbol(es|ito)?|hojas?|plantas?|petalos?|helecho|espigas?)\b/],
  ["montana", /\b(montanas?|cerros?|volcan|escaleras?|columnas?|picos?|piramide|cumbre)\b/],
  ["dos_caminos", /\b(dos|par de|doble) (\S+ )?(caminos?|hilos?|hebras?|lineas?|cordones|rayas?|columnas?)\b/],
  ["camino", /\b(caminos?|flechas?|hilos?|hilitos?|hebras?|lineas?|rayas?|puentes?|arcos?|sendero|rio|curva)\b/],
  ["burbujas", /\b(burbuj\w*|espuma|monedas?|pez|peces)\b/],
  ["velo", /\b(velos?|mantos?|faldas?|nubes?|nubecita|niebla|humo|cortinas?|clara|plumas?|medusa)\b/],
];

/** La familia de una figura por su nombre, tal como la nombró Sibila en la foto («hilo largo que sube a la izquierda»). */
export function familiaDe(marca: Pick<MarcaHuevo, "nombre" | "tipo"> | undefined): Familia {
  if (!marca) return "otra";
  const nombre = sinTildes(marca.nombre);
  for (const [familia, regla] of REGLAS) if (regla.test(nombre)) return familia;
  if (marca.tipo === "burbujas") return "burbujas";
  if (marca.tipo === "hilos") return "camino";
  if (marca.tipo === "clara") return "velo";
  return "otra";
}

/** La figura que se leyó en la primera parte es siempre la primera de la lista (así lo pide el prompt). */
export const figuraPrincipal = (marcas: MarcaHuevo[]): MarcaHuevo | undefined => marcas[0];

const DIA_MS = 86_400_000;

/** Día «AAAA-MM-DD» en que se abre la segunda parte de un vaso leído el día `leida` (los dos, en la hora de la persona). */
export function diaSegunda(leida: string): string {
  if (leida < SEGUNDA.desde) return SEGUNDA.dia;
  return new Date(Date.parse(`${leida}T12:00:00Z`) + SEGUNDA.espera * DIA_MS).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(`${hasta}T12:00:00Z`) - Date.parse(`${desde}T12:00:00Z`)) / DIA_MS);

/** «15 de enero». */
export const diaEnPalabras = (dia: string) => new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${dia}T12:00:00Z`));

/** ¿Es la noche del cuarto creciente? Solo ese día se habla de la media luna. */
export const conMediaLuna = (dia: string) => dia === SEGUNDA.dia;

/** Lo que se guarda de la segunda parte de un vaso (tabla suerte_segunda). */
export interface FilaSegunda {
  lectura_id: string;
  usuario_id: string;
  tema: Tema | null;
  respuesta: Respuesta | null;
  via: "correo" | "calendario" | "pagina" | null;
  avisada_en: string | null;
  abierta_en: string | null;
  respondida_en: string | null;
  creado_en: string;
}
