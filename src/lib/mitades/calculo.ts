import { calcularPersona, ELEMENTO_LETRA, type Elemento } from "@/lib/abjad/calculo";
import { AMIGOS, armonia, bhagyank, mulank, type Numero } from "@/lib/ank-jyotish/calculo";
import { planetasPorFecha } from "@/lib/astro/compatibilidad";
import { compatibilidadSignos, signoPorId } from "@/lib/zodiaco";
import { METODO, type MercadoMitades, type Mitad, type Relacion } from "./tipos";

export type ErrorMitad = "nombre" | "letras" | "fecha" | "edad";

/** Solo letras, espacios y los signos de un nombre: así nadie usa el campo para mandar enlaces o mensajes. */
export function limpiarNombre(texto: unknown) {
  return String(texto ?? "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}'’\- ]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24)
    .trim();
}

/** Años cumplidos hoy. */
export function edad(fecha: string, hoy: string) {
  const [a, m, d] = fecha.split("-").map(Number);
  const [ha, hm, hd] = hoy.split("-").map(Number);
  return ha - a - (hm < m || (hm === m && hd < d) ? 1 : 0);
}

const fechaReal = (f: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || f < "1900-01-01") return false;
  const d = new Date(`${f}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === f;
};

/** Calcula la mitad de una persona con sus datos. La fecha entra aquí y no sale: solo queda lo calculado. */
export function calcularMitad(mercado: MercadoMitades, datos: { nombre: unknown; fecha: unknown }, hoy: string): { mitad: Mitad } | { error: ErrorMitad } {
  const nombre = limpiarNombre(datos.nombre);
  if (!/\p{L}/u.test(nombre)) return { error: "nombre" };
  if (METODO[mercado] === "letras") {
    const p = calcularPersona(nombre, "", mercado);
    if (!p.letras.length) return { error: "letras" };
    const inicial = p.letras[0];
    const elementoInicial = ELEMENTO_LETRA[inicial.base];
    return {
      mitad: {
        metodo: "letras",
        nombre,
        escritura: p.escritura,
        inicial: inicial.escrita,
        elementoInicial,
        // Con empate manda la letra inicial, que es la que «rige» el nombre.
        dominante: p.dominantes.includes(elementoInicial) ? elementoInicial : p.dominantes[0],
        total: p.total,
        raiz: p.raiz,
      },
    };
  }
  const fecha = String(datos.fecha ?? "");
  if (!fechaReal(fecha) || fecha > hoy) return { error: "fecha" };
  if (edad(fecha, hoy) < 18) return { error: "edad" };
  if (METODO[mercado] === "numeros") return { mitad: { metodo: "numeros", nombre, mulank: mulank(Number(fecha.slice(8, 10))), bhagyank: bhagyank(fecha) } };
  const planetas = planetasPorFecha(fecha);
  return planetas ? { mitad: { metodo: "cielo", nombre, planetas } } : { error: "fecha" };
}

export type Dimension = "esencia" | "emociones" | "atraccion" | "ritmo" | "comunicacion";

export type Union =
  | { metodo: "cielo"; porcentaje: number; dimensiones: { clave: Dimension; puntaje: number }[]; fuerte: Dimension; paciencia: Dimension }
  | { metodo: "letras"; elementos: [Elemento, Elemento] }
  | { metodo: "numeros"; armonia: ReturnType<typeof armonia>; numeros: [Numero, Numero] };

const afinidad = (a: string, b: string) => {
  const sa = signoPorId(a);
  const sb = signoPorId(b);
  return sa && sb ? compatibilidadSignos(sa, sb) : 50;
};

/** Lo que sale al juntar las dos mitades. En amistad y familia no se habla de atracción, sino del ritmo (Marte con Marte). */
export function unir(a: Mitad, b: Mitad, relacion: Relacion): Union | null {
  if (a.metodo === "letras" && b.metodo === "letras") return { metodo: "letras", elementos: [a.dominante, b.dominante] };
  if (a.metodo === "numeros" && b.metodo === "numeros") return { metodo: "numeros", armonia: armonia(a.mulank, b.mulank), numeros: [a.mulank, b.mulank] };
  if (a.metodo !== "cielo" || b.metodo !== "cielo") return null;
  const pa = a.planetas;
  const pb = b.planetas;
  const dimensiones: { clave: Dimension; puntaje: number }[] = [
    { clave: "esencia", puntaje: afinidad(pa.sol, pb.sol) },
    { clave: "emociones", puntaje: afinidad(pa.luna, pb.luna) },
    relacion === "pareja"
      ? { clave: "atraccion", puntaje: Math.round((afinidad(pa.venus, pb.marte) + afinidad(pb.venus, pa.marte)) / 2) }
      : { clave: "ritmo", puntaje: afinidad(pa.marte, pb.marte) },
    { clave: "comunicacion", puntaje: afinidad(pa.mercurio, pb.mercurio) },
  ];
  const pesos = [0.3, 0.3, 0.25, 0.15];
  const porcentaje = Math.round(dimensiones.reduce((s, d, i) => s + d.puntaje * pesos[i], 0));
  const orden = [...dimensiones].sort((x, y) => y.puntaje - x.puntaje);
  return { metodo: "cielo", porcentaje, dimensiones, fuerte: orden[0].clave, paciencia: orden[orden.length - 1].clave };
}

/** Números amigos en común, para el mensaje de Sibila en hindi. */
export const amigosComunes = (a: Numero, b: Numero) => AMIGOS[a].filter((n) => AMIGOS[b].includes(n));
