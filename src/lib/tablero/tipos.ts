/**
 * Contrato del tablero en vivo (/tablero). Cada marca entrega una LecturaMarca con solo totales: ni nombres, ni
 * correos, ni textos de personas. Un dato sin fuente va como null (la página dice «sin datos»), nunca como cero.
 * SinVueltas entrega este mismo formato desde su propio sitio (GET /api/tablero/lectura).
 */
export const PERIODOS = ["hoy", "7d", "30d"] as const;
export type Periodo = (typeof PERIODOS)[number];

/** vivo: se guarda en el momento en que pasa. diario: se lee una o dos veces al día. nada: no hay fuente todavía. */
export type Ritmo = "vivo" | "diario" | "nada";

export interface Serie {
  /** Valor por hora (hoy) o por día (7d y 30d). */
  valores: number[];
  /** El mismo tramo del periodo anterior; null si ese periodo no está completo en la base. */
  previos: number[] | null;
  total: number;
  /** Total del periodo anterior hasta la misma hora. */
  previo: number | null;
  /** Último registro guardado (ISO), o null si no hay ninguno. */
  ultimo: string | null;
  /** Si el dato se empezó a contar dentro del periodo: desde cuándo (ISO). Antes de eso no es cero, es «sin datos». */
  desde?: string | null;
}

export interface Fila { clave: string; n: number }
export interface Monto { moneda: string; valor: number }

export interface FilaRed {
  red: string;
  /** Lo que la gente escribió en el periodo; null si nadie nos lo entrega. */
  comentarios: number | null;
  mensajes: number | null;
  ritmo: Ritmo;
}

export interface FilaReaccion { red: string; publicaciones: number; meGusta: number; compartidos: number | null; leido: string }
export interface FilaSeguidores { cuenta: string; n: number; cambio: number | null; leido: string }
export interface Fuente { dato: string; ritmo: Ritmo; cada: string; ultimo: string | null; nota?: string }

export interface LecturaMarca {
  marca: string;
  periodo: Periodo;
  /** Momento en que se leyó la base (ISO). */
  leido: string;
  /** Primer instante de cada tramo (ISO); hoy son horas, 7d y 30d son días de Bogotá. */
  tramos: string[];
  tramo: "hora" | "dia";
  visitas: Serie | null;
  interacciones: Serie | null;
  cuentas: Serie | null;
  ventas: (Serie & { montos: Monto[]; pendientes: number; montosPendientes: Monto[]; regalos: number | null }) | null;
  /** Páginas abiertas (todas, no solo la de entrada); null mientras no exista el contador. */
  vistas: Serie | null;
  /** Todas las páginas abiertas; vacía mientras no exista el contador. */
  paginas: Fila[];
  /** La página por la que entró cada visitante nuevo; null si el sitio no cuenta visitas. */
  entradas: Fila[] | null;
  origenes: Fila[];
  paises: Fila[];
  /** Visitas desde países donde las redes tienen sus servidores y casi nadie crea cuenta. */
  posiblesRobots: number | null;
  redes: FilaRed[];
  reacciones: FilaReaccion[] | null;
  embudo: Fila[];
  seguidores: FilaSeguidores[] | null;
  fuentes: Fuente[];
}

export type RespuestaTablero = { ok: true; lectura: LecturaMarca } | { ok: false; marca: string; motivo: string; pendiente: boolean };
