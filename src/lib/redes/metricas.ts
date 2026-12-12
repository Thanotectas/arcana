import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { idPaginaDeIdioma, resolverPagina } from "./pagina";
import { cuentaInstagram } from "./instagram";
import { tokenPaginaIdioma } from "./facebook";
import { estadisticasYoutube } from "./youtube";
import { NOMBRE_TIPO, sumarDias, type PublicacionProgramada } from "./calendario";
import { fechaBogota } from "./carta-dia";

/**
 * Rendimiento de las publicaciones en Instagram, Facebook y YouTube. Un cron
 * diario (`/api/cron/metricas`) toma lo publicado en los últimos 14 días
 * (carta del día en cada idioma, carrusel, juego, agente de redes, videos y
 * Shorts), pregunta sus cifras y las guarda en `metricas_redes`. Sin el permiso de estadísticas se guardan al menos los
 * "me gusta" y los comentarios.
 *
 * Instagram: campos `like_count` y `comments_count` (instagram_basic) y, con
 * instagram_manage_insights, `/insights` con views, reach, saved y shares.
 * Facebook: reacciones, comentarios y compartidos de la publicación
 * (pages_read_engagement).
 */
const API = "https://graph.facebook.com/v25.0";
const DIAS = 14;

type Fila = Database["public"]["Tables"]["metricas_redes"]["Insert"];
type Cifras = Pick<Fila, "vistas" | "alcance" | "me_gusta" | "comentarios" | "guardados" | "compartidos" | "detalle">;

async function consultar<T>(ruta: string, token: string): Promise<T> {
  const res = await fetch(`${API}/${ruta}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  const datos = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; code?: number } };
  if (!res.ok || datos.error) {
    const e = datos.error;
    throw new Error(`${e?.message ?? res.status}${e?.code ? ` (código ${e.code})` : ""}`);
  }
  return datos;
}

async function cifrasInstagram(mediaId: string, token: string): Promise<Cifras> {
  const base = await consultar<{ like_count?: number; comments_count?: number }>(`${mediaId}?fields=like_count,comments_count`, token);
  const cifras: Cifras = { me_gusta: base.like_count ?? null, comentarios: base.comments_count ?? null };
  // Primero las métricas de 2025 en adelante (views); si Meta no las acepta para ese contenido, las básicas.
  for (const metricas of ["views,reach,saved,shares", "reach,saved,shares"]) {
    try {
      const r = await consultar<{ data?: { name: string; values?: { value?: number }[]; total_value?: { value?: number } }[] }>(`${mediaId}/insights?metric=${metricas}`, token);
      for (const m of r.data ?? []) {
        const v = m.total_value?.value ?? m.values?.[0]?.value ?? null;
        if (m.name === "views") cifras.vistas = v;
        if (m.name === "reach") cifras.alcance = v;
        if (m.name === "saved") cifras.guardados = v;
        if (m.name === "shares") cifras.compartidos = v;
      }
      return cifras;
    } catch (e) {
      const texto = e instanceof Error ? e.message : String(e);
      if (/permission|\(#10\)|\(#200\)|código 10\)|código 200\)/i.test(texto)) {
        cifras.detalle = "Sin permiso de estadísticas (instagram_manage_insights): solo me gusta y comentarios.";
        return cifras;
      }
      cifras.detalle = texto.slice(0, 200);
    }
  }
  return cifras;
}

type Resumen = { summary?: { total_count?: number } };
type RespuestaFacebook = { reactions?: Resumen; likes?: Resumen; comments?: Resumen; shares?: { count?: number } };

/**
 * Consultas de Facebook de la más completa a la más básica. La carta del día
 * se publica como foto o video y Meta responde «nonexisting field (reactions)»
 * para ese objeto; entonces se piden los "me gusta" (`likes`), que sí existen.
 */
const CONSULTAS_FACEBOOK = [
  "reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0),shares",
  "reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0)",
  "likes.summary(true).limit(0),comments.summary(true).limit(0)",
];

async function cifrasFacebook(postId: string, token: string): Promise<Cifras> {
  // El id guardado suele ser el de la publicación («página_objeto»); si ninguna consulta sirve, se prueba con el objeto (foto o video).
  const ids = postId.includes("_") ? [postId, postId.split("_").pop()!] : [postId];
  let ultimo: unknown = null;
  for (const id of ids) {
    for (const campos of CONSULTAS_FACEBOOK) {
      try {
        const r = await consultar<RespuestaFacebook>(`${id}?fields=${campos}`, token);
        return {
          me_gusta: r.reactions?.summary?.total_count ?? r.likes?.summary?.total_count ?? null,
          comentarios: r.comments?.summary?.total_count ?? null,
          compartidos: r.shares?.count ?? null,
        };
      } catch (e) {
        ultimo = e;
      }
    }
  }
  throw ultimo instanceof Error ? ultimo : new Error(String(ultimo));
}

function tokenInstagram() {
  return process.env.IG_PAGE_TOKEN ?? process.env.META_PAGE_TOKEN ?? "";
}

function tokenFacebook() {
  return process.env.FB_PAGE_TOKEN ?? process.env.META_PAGE_TOKEN ?? process.env.IG_PAGE_TOKEN ?? "";
}

type RedMetrica = "instagram" | "facebook" | "youtube";

interface Pendiente {
  red: RedMetrica;
  media_id: string;
  origen: "carta_dia" | "programada" | "carrusel" | "video" | "juego";
  referencia: string;
  fecha: string;
  tipo: string;
  formato: string | null;
  /** Idioma del contenido (null = español en la cuenta principal). */
  idioma?: string | null;
  /** Cuenta por la que salió: null = la principal; si no, la del idioma (videos, carta en árabe o hindi, páginas de idioma). */
  cuenta?: string | null;
}

/** Tipos de `publicaciones_redes` que se miden, con su origen en `metricas_redes` y su nombre. */
const TIPOS_MEDIDOS: Record<string, { origen: Pendiente["origen"]; nombre: string; idioma?: string; formato?: string }> = {
  carta_dia: { origen: "carta_dia", nombre: "Carta del día" },
  carrusel: { origen: "carrusel", nombre: "Carrusel de signos", formato: "carrusel" },
  carta_dia_tr: { origen: "carta_dia", nombre: "Carta del día", idioma: "tr", formato: "reel" },
  carta_dia_ar: { origen: "carta_dia", nombre: "Carta del día", idioma: "ar", formato: "reel" },
  carta_dia_hi: { origen: "carta_dia", nombre: "Carta del día", idioma: "hi", formato: "reel" },
  juego: { origen: "juego", nombre: "Juego del día", formato: "imagen" },
  publicacion: { origen: "programada", nombre: "Publicación" },
};

/**
 * Antes solo se medían la carta del día en español y el carrusel; desde la migración 0102 también la carta en turco,
 * árabe e hindi, el juego del día y los Shorts de YouTube. REDES_METRICAS_AMPLIAS=0 vuelve a lo de antes.
 */
function medirTodo() {
  return process.env.REDES_METRICAS_AMPLIAS !== "0";
}

/** Publicaciones de los últimos 14 días que tienen id en Meta o en YouTube. */
async function publicadas(admin: SupabaseClient<Database>, hoy: string): Promise<Pendiente[]> {
  const desde = sumarDias(hoy, -DIAS);
  const tipos = medirTodo() ? Object.keys(TIPOS_MEDIDOS) : ["carta_dia", "carrusel"];
  const [{ data: cartas }, { data: programadas }, { data: videos }] = await Promise.all([
    admin.from("publicaciones_redes").select("red, tipo, fecha, referencia").eq("estado", "publicada").in("tipo", tipos).gte("fecha", desde).not("referencia", "is", null),
    admin.from("publicaciones_programadas").select("id, fecha, tipo, etiqueta, resultados").gte("fecha", desde).in("estado", ["publicada", "error"]),
    admin.from("videos_programados").select("id, red, idioma, archivo, titulo, referencia, publicar_en").eq("estado", "publicada").in("red", ["instagram", "facebook"]).gte("publicar_en", `${desde}T00:00:00Z`).not("referencia", "is", null),
  ]);
  const lista: Pendiente[] = [];
  for (const c of cartas ?? []) {
    const t = TIPOS_MEDIDOS[c.tipo];
    if (!c.referencia || !t) continue;
    // Las páginas de Facebook de cada idioma se registran como «facebook_ar» / «facebook_hi».
    const paginaIdioma = c.red === "facebook_ar" ? "ar" : c.red === "facebook_hi" ? "hi" : null;
    const red: RedMetrica | null = c.red === "instagram" ? "instagram" : c.red === "facebook" || paginaIdioma ? "facebook" : c.red === "youtube" && medirTodo() ? "youtube" : null;
    if (!red) continue;
    // La publicación del agente solo sale sola en YouTube; en Instagram y Facebook se mide desde publicaciones_programadas.
    if (c.tipo === "publicacion" && red !== "youtube") continue;
    const idioma = paginaIdioma ?? t.idioma ?? null;
    // En Instagram cada idioma sale por su cuenta; en la página principal de Facebook todo sale por la misma.
    const cuenta = paginaIdioma ?? (red === "instagram" && idioma && idioma !== "tr" ? idioma : null);
    const nombre = `${t.nombre}${idioma ? ` (${idioma})` : ""}${red === "youtube" ? " · YouTube" : ""}`;
    lista.push({ red, media_id: c.referencia, origen: t.origen, referencia: c.fecha, fecha: c.fecha, tipo: nombre, formato: red === "youtube" ? "short" : t.formato ?? null, idioma, cuenta });
  }
  for (const p of (programadas ?? []) as Pick<PublicacionProgramada, "id" | "fecha" | "tipo" | "etiqueta" | "resultados">[]) {
    for (const red of ["instagram", "facebook"] as const) {
      const r = p.resultados?.[red];
      if (r?.id) lista.push({ red, media_id: r.id, origen: "programada", referencia: p.id, fecha: p.fecha, tipo: `${NOMBRE_TIPO[p.tipo]} · ${p.etiqueta}`, formato: r.formato ?? null });
    }
  }
  for (const v of videos ?? []) {
    const red = v.red as "instagram" | "facebook";
    const nombre = (v.titulo || v.archivo).replace(/\.mp4$/i, "");
    lista.push({ red, media_id: v.referencia as string, origen: "video", referencia: String(v.id), fecha: v.publicar_en.slice(0, 10), tipo: `Video · ${nombre}`, formato: "reel", idioma: v.idioma, cuenta: v.idioma });
  }
  return lista;
}

/** Token de la cuenta por la que salió la publicación (los videos y la carta en otros idiomas van por la cuenta de su idioma). */
async function tokenDe(p: Pendiente, igPrincipal: string, fbPrincipal: { token: string } | null, cache: Map<string, string | null>) {
  if (!p.cuenta) return p.red === "instagram" ? igPrincipal || null : fbPrincipal?.token ?? null;
  const clave = `${p.red}-${p.cuenta}`;
  if (!cache.has(clave)) {
    let token: string | null = null;
    if (p.red === "instagram") token = (await cuentaInstagram(p.cuenta as "es" | "ar" | "hi").catch(() => null))?.token ?? null;
    else if (p.cuenta === "ar" || p.cuenta === "hi") token = (await resolverPagina(tokenPaginaIdioma(p.cuenta), idPaginaDeIdioma(p.cuenta)).catch(() => null))?.token ?? null;
    else token = fbPrincipal?.token ?? null;
    cache.set(clave, token);
  }
  return cache.get(clave) ?? null;
}

/** Consulta a Meta y a YouTube las cifras de lo publicado en los últimos 14 días y las guarda. */
export async function actualizarMetricas(admin: SupabaseClient<Database>, hoy = fechaBogota()) {
  const lista = await publicadas(admin, hoy);
  const igToken = tokenInstagram();
  const fb = tokenFacebook() ? await resolverPagina(tokenFacebook()).catch(() => null) : null;
  let actualizadas = 0;
  const errores: string[] = [];
  const tokens = new Map<string, string | null>();
  // YouTube: una sola consulta para todos los Shorts (1 unidad del cupo por cada 50).
  const idsYoutube = lista.filter((p) => p.red === "youtube").map((p) => p.media_id);
  let youtube = new Map<string, Cifras>();
  if (idsYoutube.length) {
    try {
      youtube = await estadisticasYoutube(admin, idsYoutube);
    } catch (e) {
      errores.push(`youtube: ${(e instanceof Error ? e.message : String(e)).slice(0, 160)}`);
    }
  }
  // Si la migración 0102 aún no está aplicada, la base rechaza las filas de YouTube y del juego: se avisa una vez y se siguen las demás.
  let sinMigracion = false;
  for (const p of lista) {
    if (sinMigracion && (p.red === "youtube" || p.origen === "juego")) continue;
    let cifras: Cifras;
    try {
      if (p.red === "youtube") {
        const c = youtube.get(p.media_id);
        if (!c) continue;
        cifras = c;
      } else {
        const token = await tokenDe(p, igToken, fb, tokens);
        if (!token) continue;
        cifras = p.red === "instagram" ? await cifrasInstagram(p.media_id, token) : await cifrasFacebook(p.media_id, token);
      }
    } catch (e) {
      const texto = e instanceof Error ? e.message : String(e);
      errores.push(`${p.red} ${p.media_id}: ${texto.slice(0, 160)}`);
      cifras = { detalle: texto.slice(0, 200) };
    }
    const fila: Fila = {
      red: p.red,
      media_id: p.media_id,
      origen: p.origen,
      referencia: p.referencia,
      fecha: p.fecha,
      tipo: p.tipo,
      formato: p.formato,
      idioma: p.idioma ?? null,
      vistas: cifras.vistas ?? null,
      alcance: cifras.alcance ?? null,
      me_gusta: cifras.me_gusta ?? null,
      comentarios: cifras.comentarios ?? null,
      guardados: cifras.guardados ?? null,
      compartidos: cifras.compartidos ?? null,
      detalle: cifras.detalle ?? null,
      actualizado_en: new Date().toISOString(),
    };
    const { error } = await admin.from("metricas_redes").upsert(fila, { onConflict: "red,media_id" });
    if (error?.code === "23514" && (p.red === "youtube" || p.origen === "juego")) {
      sinMigracion = true;
      errores.push("Falta aplicar la migración 0102 (métricas de YouTube y del juego): por ahora se omiten.");
    } else if (error) errores.push(`guardar ${p.red} ${p.media_id}: ${error.message}`);
    else actualizadas++;
  }
  return { revisadas: lista.length, actualizadas, errores };
}

export type MetricaRed = Database["public"]["Tables"]["metricas_redes"]["Row"];

/** Interacciones de una publicación: me gusta + comentarios + guardados + compartidos. */
export function interacciones(m: Pick<MetricaRed, "me_gusta" | "comentarios" | "guardados" | "compartidos">) {
  return (m.me_gusta ?? 0) + (m.comentarios ?? 0) + (m.guardados ?? 0) + (m.compartidos ?? 0);
}

export interface PromedioTipo {
  tipo: string;
  publicaciones: number;
  vistas: number | null;
  interacciones: number;
}

/**
 * Promedio por tipo de publicación (el rótulo antes del "·": Carta del día,
 * Una lectura, Guía gratis, Signo de la semana…), del mejor al peor.
 */
export function promediosPorTipo(filas: MetricaRed[]): PromedioTipo[] {
  const grupos = new Map<string, MetricaRed[]>();
  for (const f of filas) {
    const clave = f.tipo.split(" · ")[0];
    grupos.set(clave, [...(grupos.get(clave) ?? []), f]);
  }
  return [...grupos.entries()]
    .map(([tipo, lista]) => {
      const conVistas = lista.filter((x) => x.vistas != null);
      return {
        tipo,
        publicaciones: lista.length,
        vistas: conVistas.length ? Math.round(conVistas.reduce((s, x) => s + (x.vistas ?? 0), 0) / conVistas.length) : null,
        interacciones: Math.round((lista.reduce((s, x) => s + interacciones(x), 0) / lista.length) * 10) / 10,
      };
    })
    .sort((a, b) => b.interacciones - a.interacciones || (b.vistas ?? 0) - (a.vistas ?? 0));
}
