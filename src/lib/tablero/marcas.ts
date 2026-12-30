import "server-only";
import { leerArcana } from "./arcana";
import { PERIODOS, type LecturaMarca, type Periodo, type RespuestaTablero } from "./tipos";

/**
 * Marcas del tablero. Para sumar otra: agregar una fila con su propia lectura, o con la dirección de una ruta que
 * entregue una LecturaMarca y valide el token OIDC de este proyecto de Vercel (así no hay claves que copiar ni guardar).
 */
type Marca = { id: string; nombre: string } & ({ leer: (p: Periodo) => Promise<LecturaMarca> } | { url: string });

const MARCAS: Marca[] = [
  { id: "arcana", nombre: "Arcana", leer: leerArcana },
  { id: "sinvueltas", nombre: "SinVueltas", url: "https://sinvueltas.com.co/api/tablero/lectura" },
];

export const NOMBRES_MARCAS = MARCAS.map(({ id, nombre }) => ({ id, nombre }));
export const periodoValido = (v: string | null): Periodo => (PERIODOS as readonly string[]).includes(v ?? "") ? (v as Periodo) : "hoy";

const externas = new Map<string, { hasta: number; r: RespuestaTablero }>();

async function leerExterna(marca: { id: string; nombre: string; url: string }, periodo: Periodo, token: string | null): Promise<RespuestaTablero> {
  const clave = `${marca.id}:${periodo}`;
  const guardada = externas.get(clave);
  if (guardada && guardada.hasta > Date.now()) return guardada.r;
  const fallo = (motivo: string, pendiente = false): RespuestaTablero => ({ ok: false, marca: marca.id, motivo, pendiente });
  let r: RespuestaTablero;
  try {
    const res = await fetch(`${marca.url}?periodo=${periodo}`, { headers: token ? { authorization: `Bearer ${token}` } : {}, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12_000) });
    if (res.status === 404) r = fallo(`El sitio de ${marca.nombre} todavía no entrega sus totales.`, true);
    else if (!res.ok) r = fallo(`El sitio de ${marca.nombre} respondió con un error (${res.status}).`);
    else {
      const lectura = (await res.json()) as LecturaMarca;
      r = lectura?.marca === marca.id && Array.isArray(lectura.tramos) ? { ok: true, lectura } : fallo(`La respuesta de ${marca.nombre} no tiene el formato esperado.`);
    }
  } catch {
    r = fallo(`No se pudo leer el sitio de ${marca.nombre}.`);
  }
  // Un minuto de memoria: cada lectura gasta una función del otro sitio.
  externas.set(clave, { hasta: Date.now() + (r.ok ? 30_000 : 60_000), r });
  return r;
}

export async function leerMarca(id: string | null, periodo: Periodo, token: string | null): Promise<RespuestaTablero> {
  const marca = MARCAS.find((m) => m.id === id) ?? MARCAS[0];
  if ("url" in marca) return leerExterna(marca, periodo, token);
  try {
    return { ok: true, lectura: await marca.leer(periodo) };
  } catch (e) {
    console.error("[tablero]", marca.id, e instanceof Error ? e.message : e);
    return { ok: false, marca: marca.id, motivo: `No se pudo leer la base de ${marca.nombre}.`, pendiente: false };
  }
}
