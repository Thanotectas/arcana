import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { DIA, enRango, medianoche, rangoDe, serieDe, tramosDe, type Rango } from "./tiempo";
import type { Fila, FilaReaccion, FilaRed, FilaSeguidores, LecturaMarca, Monto, Periodo } from "./tipos";

/**
 * Lectura de Arcana para el tablero: solo lee y solo entrega totales. Lo de hoy se consulta en cada lectura (con 10 s
 * de memoria); los días ya cerrados se guardan 10 minutos para no gastar base ni tráfico repitiendo lo que no cambia.
 */
const PAGINA = 1000;
const VIVO_MS = 10_000;
const CERRADO_MS = 600_000;
/** Países donde Facebook e Instagram tienen los servidores que abren enlaces; en 30 días casi no salió ninguna cuenta de ahí. */
const PAISES_ROBOT = new Set(["US", "SE", "IE"]);
const NOMBRE_ORIGEN: Record<string, string> = { ig: "instagram", desconocido: "directo", "chatgpt-com": "chatgpt" };

type Admin = ReturnType<typeof getSupabaseAdmin>;
type Respuesta<T> = PromiseLike<{ data: T[] | null; error: { message: string; code?: string } | null }>;

const memoria = new Map<string, { hasta: number; valor: Promise<unknown> }>();
function recordar<T>(clave: string, ms: number, leer: () => Promise<T>): Promise<T> {
  const ahora = Date.now();
  const guardado = memoria.get(clave);
  if (guardado && guardado.hasta > ahora) return guardado.valor as Promise<T>;
  if (memoria.size > 60) for (const [k, v] of memoria) if (v.hasta <= ahora) memoria.delete(k);
  const valor = leer();
  memoria.set(clave, { hasta: ahora + ms, valor });
  valor.catch(() => memoria.delete(clave)); // un fallo no se recuerda
  return valor;
}

async function todas<T>(nombre: string, consulta: (a: number, b: number) => Respuesta<T>): Promise<T[]> {
  const filas: T[] = [];
  for (let a = 0; ; a += PAGINA) {
    const { data, error } = await consulta(a, a + PAGINA - 1);
    if (error) throw new Error(`${nombre}: ${error.message}`);
    filas.push(...(data ?? []));
    if (!data || data.length < PAGINA) return filas;
  }
}

/** Días cerrados (memoria larga) más lo de hoy (memoria corta), para tablas con creado_en. */
async function historia<T extends { creado_en: string }>(nombre: string, ahora: number, consulta: (desde: string, hasta: string, a: number, b: number) => Respuesta<T>) {
  const hoy = medianoche(ahora);
  const inicio = new Date(hoy - 60 * DIA).toISOString(), corte = new Date(hoy).toISOString(), fin = new Date(hoy + DIA).toISOString();
  const [cerrado, vivo] = await Promise.all([
    recordar(`${nombre}:${corte}`, CERRADO_MS, () => todas(nombre, (a, b) => consulta(inicio, corte, a, b))),
    recordar(`${nombre}:hoy:${corte}`, VIVO_MS, () => todas(nombre, (a, b) => consulta(corte, fin, a, b))),
  ]);
  return [...cerrado, ...vivo];
}

function contar<T>(filas: T[], clave: (f: T) => string): Fila[] {
  const m = new Map<string, number>();
  for (const f of filas) m.set(clave(f), (m.get(clave(f)) ?? 0) + 1);
  return ordenar(m);
}
const ordenar = (m: Map<string, number>): Fila[] => [...m].map(([clave, n]) => ({ clave, n })).sort((a, b) => b.n - a.n || a.clave.localeCompare(b.clave));
const montos = (o: { moneda: string; monto_centavos: number }[]): Monto[] => {
  const m = new Map<string, number>();
  for (const x of o) m.set(x.moneda, (m.get(x.moneda) ?? 0) + x.monto_centavos / 100);
  return [...m].map(([moneda, valor]) => ({ moneda, valor }));
};
const personas = (filas: { usuario_id: string | null }[]) => new Set(filas.map((f) => f.usuario_id).filter(Boolean)).size;
const ms = (f: { creado_en: string }) => Date.parse(f.creado_en);
const ultimoDe = (filas: { creado_en: string }[]) => filas.reduce<string | null>((u, f) => (!u || Date.parse(f.creado_en) > Date.parse(u) ? f.creado_en : u), null);

/** Primer registro de cada tabla: con eso se sabe si el periodo anterior está completo. Los valores salen de la base, no se suponen. */
async function primeros(admin: Admin) {
  const uno = async (r: Respuesta<{ creado_en: string }>) => { const { data } = await r; return data?.[0] ? Date.parse(data[0].creado_en) : null; };
  const [visitas, interacciones, cuentas] = await Promise.all([
    uno(admin.from("visitas").select("creado_en").order("creado_en").limit(1)),
    uno(admin.from("interacciones_redes").select("creado_en").order("creado_en").limit(1)),
    uno(admin.from("perfiles").select("creado_en").order("creado_en").limit(1)),
  ]);
  return { visitas, interacciones, cuentas };
}

/** Contador de páginas abiertas (migración 0120). Sin la tabla devuelve null y el tablero dice «sin datos». */
async function leerVistas(admin: Admin, ahora: number) {
  const hoy = medianoche(ahora);
  return recordar(`vistas:${hoy}`, VIVO_MS, async () => {
    const filas: { tramo: string; ruta: string; vistas: number }[] = [];
    for (let a = 0; ; a += PAGINA) {
      const { data, error } = await admin.from("vistas_pagina").select("tramo, ruta, vistas").gte("tramo", new Date(hoy - 60 * DIA).toISOString()).order("tramo").order("ruta").range(a, a + PAGINA - 1);
      if (error) return null;
      filas.push(...(data ?? []));
      if (!data || data.length < PAGINA) return filas;
    }
  });
}

function filasSeguidores(filas: { fecha: string; red: string; seguidores: number | null; creado_en: string }[], r: Rango): FilaSeguidores[] {
  const dia = (t: number) => new Date(t - 5 * 3_600_000).toISOString().slice(0, 10);
  const base = dia(r.desde - DIA);
  const porCuenta = new Map<string, typeof filas>();
  for (const f of filas) if (f.seguidores !== null) porCuenta.set(f.red, [...(porCuenta.get(f.red) ?? []), f]);
  return [...porCuenta].map(([cuenta, lista]) => {
    const orden = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha));
    const actual = orden[orden.length - 1];
    const antes = orden.filter((f) => f.fecha <= base).pop();
    return { cuenta, n: actual.seguidores as number, cambio: antes && actual.fecha > base ? (actual.seguidores as number) - (antes.seguidores as number) : null, leido: actual.creado_en };
  }).sort((a, b) => b.n - a.n);
}

export async function leerArcana(periodo: Periodo): Promise<LecturaMarca> {
  const admin = getSupabaseAdmin();
  const ahora = Date.now();
  const r = rangoDe(periodo, ahora);
  const hoy = medianoche(ahora);

  const [visitas, interacciones, perfiles, eventos, lecturas, movimientos, ordenesTodas, metricas, seguidoresFilas, vistasFilas, primero, ilimitados] = await Promise.all([
    historia("visitas", ahora, (d, h, a, b) => admin.from("visitas").select("creado_en, ruta, origen, pais").gte("creado_en", d).lt("creado_en", h).order("id").range(a, b)),
    historia("interacciones", ahora, (d, h, a, b) => admin.from("interacciones_redes").select("creado_en, red, tipo").gte("creado_en", d).lt("creado_en", h).order("id").range(a, b)),
    historia("perfiles", ahora, (d, h, a, b) => admin.from("perfiles").select("creado_en").eq("ilimitado", false).gte("creado_en", d).lt("creado_en", h).order("creado_en").order("id").range(a, b)),
    historia("eventos", ahora, (d, h, a, b) => admin.from("eventos_compra").select("creado_en, evento, usuario_id").gte("creado_en", d).lt("creado_en", h).order("id").range(a, b)),
    historia("lecturas", ahora, (d, h, a, b) => admin.from("lecturas").select("creado_en, usuario_id").eq("estado", "lista").gte("creado_en", d).lt("creado_en", h).order("creado_en").order("id").range(a, b)),
    historia("movimientos", ahora, (d, h, a, b) => admin.from("movimientos_creditos").select("creado_en, motivo").or("motivo.eq.bienvenida,motivo.like.regalo:*,motivo.like.invitacion:*").gte("creado_en", d).lt("creado_en", h).order("id").range(a, b)),
    recordar("ordenes", VIVO_MS, () => todas("ordenes", (a, b) => admin.from("ordenes").select("creado_en, usuario_id, estado, moneda, monto_centavos").eq("es_prueba", false).order("creado_en").range(a, b))),
    recordar(`metricas:${hoy}`, 60_000, () => todas("metricas_redes", (a, b) => admin.from("metricas_redes").select("red, fecha, me_gusta, compartidos, actualizado_en").gte("fecha", new Date(hoy - 31 * DIA).toISOString().slice(0, 10)).order("id").range(a, b))),
    recordar(`seguidores:${hoy}`, 60_000, () => todas("seguidores_redes", (a, b) => admin.from("seguidores_redes").select("fecha, red, seguidores, creado_en").gte("fecha", new Date(hoy - 40 * DIA).toISOString().slice(0, 10)).order("id").range(a, b))),
    leerVistas(admin, ahora),
    recordar("primeros", CERRADO_MS, () => primeros(admin)),
    recordar("ilimitados", CERRADO_MS, async () => new Set((await todas("ilimitados", (a, b) => admin.from("perfiles").select("id").eq("ilimitado", true).order("id").range(a, b))).map((p) => p.id))),
  ]);

  const dentro = <T extends { creado_en: string }>(filas: T[]) => filas.filter((f) => enRango(ms(f), r));
  const cliente = <T extends { usuario_id: string | null }>(filas: T[]) => filas.filter((f) => !f.usuario_id || !ilimitados.has(f.usuario_id));
  const serie = (filas: { creado_en: string }[], desde: number | null) => serieDe(filas.map((f) => ({ t: ms(f) })), r, desde);

  const visitasP = dentro(visitas);
  const interP = dentro(interacciones);
  const eventosP = cliente(dentro(eventos));
  const ordenes = cliente(ordenesTodas);
  const pagadas = ordenes.filter((o) => o.estado === "aprobada");
  const ordenesP = dentro(ordenes);
  const pagadasP = ordenesP.filter((o) => o.estado === "aprobada");
  const pendientesP = ordenesP.filter((o) => o.estado === "pendiente");

  const vistas = vistasFilas && vistasFilas.length ? serieDe(vistasFilas.map((v) => ({ t: Date.parse(v.tramo), n: v.vistas })), r, Date.parse(vistasFilas[0].tramo)) : null;
  const paginasVistas = new Map<string, number>();
  for (const v of vistasFilas ?? []) if (enRango(Date.parse(v.tramo), r)) paginasVistas.set(v.ruta, (paginasVistas.get(v.ruta) ?? 0) + v.vistas);

  const redes: FilaRed[] = (["instagram", "facebook", "youtube"] as const).map((red) => {
    const de = interP.filter((i) => i.red === red);
    return { red, comentarios: de.filter((i) => i.tipo === "comentario").length, mensajes: red === "youtube" ? null : de.filter((i) => i.tipo === "mensaje").length, ritmo: red === "youtube" ? "diario" : "vivo" };
  });
  redes.push({ red: "tiktok", comentarios: null, mensajes: null, ritmo: "nada" });

  // Las reacciones se suman por la fecha de la publicación, no por la del «me gusta»: Meta no dice cuándo se dio cada uno.
  const diaDe = (t: number) => new Date(t - 5 * 3_600_000).toISOString().slice(0, 10);
  const reacciones: FilaReaccion[] = [];
  for (const red of ["instagram", "facebook", "youtube"]) {
    const de = metricas.filter((m) => m.red === red && m.fecha >= diaDe(r.desde) && m.fecha <= diaDe(r.hasta) && m.me_gusta !== null);
    if (!de.length) continue;
    const comp = de.filter((m) => m.compartidos !== null);
    reacciones.push({ red, publicaciones: de.length, meGusta: de.reduce((s, m) => s + (m.me_gusta ?? 0), 0), compartidos: comp.length ? comp.reduce((s, m) => s + (m.compartidos ?? 0), 0) : null, leido: de.reduce((u, m) => (m.actualizado_en > u ? m.actualizado_en : u), "") });
  }
  const leidoMetricas = metricas.reduce<string | null>((u, m) => (!u || m.actualizado_en > u ? m.actualizado_en : u), null);
  const seguidores = filasSeguidores(seguidoresFilas, r);

  const embudo: Fila[] = [
    { clave: "Visitas nuevas", n: visitasP.length },
    { clave: "Cuentas nuevas", n: dentro(perfiles).length },
    { clave: "Hicieron una lectura", n: personas(cliente(dentro(lecturas))) },
    { clave: "Vieron los paquetes", n: personas(eventosP.filter((e) => e.evento === "vio_paquetes")) },
    { clave: "Tocaron comprar", n: personas(eventosP.filter((e) => e.evento === "toco_comprar")) },
    { clave: "Pagaron", n: personas(pagadasP) },
  ];

  return {
    marca: "arcana", periodo, leido: new Date(ahora).toISOString(), tramos: tramosDe(r), tramo: r.tramo,
    visitas: serie(visitas, primero.visitas),
    interacciones: serie(interacciones, primero.interacciones),
    cuentas: serie(perfiles, primero.cuentas),
    ventas: { ...serie(pagadas, primero.cuentas), montos: montos(pagadasP), pendientes: pendientesP.length, montosPendientes: montos(pendientesP), regalos: dentro(movimientos).length },
    vistas,
    paginasDe: vistas ? "vistas" : "entrada",
    paginas: (vistas ? ordenar(paginasVistas) : contar(visitasP, (v) => v.ruta)).slice(0, 40),
    origenes: contar(visitasP, (v) => NOMBRE_ORIGEN[v.origen] ?? v.origen).slice(0, 20),
    paises: contar(visitasP, (v) => v.pais ?? "??").slice(0, 30),
    posiblesRobots: visitasP.filter((v) => v.pais && PAISES_ROBOT.has(v.pais)).length,
    redes, reacciones, embudo, seguidores,
    fuentes: [
      { dato: "Visitas nuevas", ritmo: "vivo", cada: "Al momento", ultimo: ultimoDe(visitas), nota: "Cuenta la primera visita de cada navegador." },
      vistas
        ? { dato: "Páginas abiertas", ritmo: "vivo", cada: "Al momento", ultimo: vistas.ultimo, nota: "Se agrupan cada 10 minutos." }
        : { dato: "Páginas abiertas", ritmo: "nada", cada: "Sin datos", ultimo: null, nota: "El contador está listo y falta activarlo en miarcana.com." },
      { dato: "Comentarios y mensajes de Instagram y Facebook", ritmo: "vivo", cada: "Al momento", ultimo: ultimoDe(interacciones.filter((i) => i.red !== "youtube")) },
      { dato: "Comentarios de YouTube", ritmo: "diario", cada: "2 veces al día", ultimo: ultimoDe(interacciones.filter((i) => i.red === "youtube")), nota: "La hora es la del último comentario." },
      { dato: "Cuentas nuevas", ritmo: "vivo", cada: "Al momento", ultimo: ultimoDe(perfiles) },
      { dato: "Ventas", ritmo: "vivo", cada: "Al momento", ultimo: ultimoDe(pagadas), nota: "PayPal, Bold y Google Play. La hora es la de la última venta." },
      { dato: "Me gusta y compartidos", ritmo: "diario", cada: "1 vez al día", ultimo: leidoMetricas },
      { dato: "Seguidores", ritmo: "diario", cada: "1 vez al día", ultimo: seguidores.reduce<string | null>((u, s) => (!u || s.leido > u ? s.leido : u), null) },
      { dato: "TikTok", ritmo: "nada", cada: "Sin datos", ultimo: null, nota: "La app de marketing lo lee una vez al día y falta traerlo aquí." },
    ],
  };
}
