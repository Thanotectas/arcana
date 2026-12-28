import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { sitio } from "@/lib/correo";

/**
 * Pinterest: una cuenta de empresa por idioma (es, en, tr, ar, hi), conectada desde /admin/redes con OAuth.
 * - Al conectar se crean los cinco tableros de ese idioma (si ya existen con el mismo nombre, se reutilizan).
 * - La cola de videos programados publica pines (red «pinterest»): imagen o video, con su título, su descripción,
 *   su enlace a miarcana.com y su tablero.
 * Variables: PINTEREST_APP_ID y PINTEREST_APP_SECRET (developers.pinterest.com → la app de Arcana). Con el acceso de
 * prueba («Trial») Pinterest solo deja crear pines en el sandbox: pon PINTEREST_API=https://api-sandbox.pinterest.com/v5
 * hasta que aprueben el acceso estándar, y luego quítala.
 */
type Admin = SupabaseClient<Database>;
export const IDIOMAS_PINTEREST = ["es", "en", "tr", "ar", "hi"] as const;
export type IdiomaPinterest = (typeof IDIOMAS_PINTEREST)[number];
export const esIdiomaPinterest = (x: unknown): x is IdiomaPinterest => typeof x === "string" && (IDIOMAS_PINTEREST as readonly string[]).includes(x);

const SCOPES = ["user_accounts:read", "boards:read", "boards:write", "pins:read", "pins:write"];
const clienteId = () => (process.env.PINTEREST_APP_ID ?? "").trim();
const secreto = () => (process.env.PINTEREST_APP_SECRET ?? "").trim();
const API = () => (process.env.PINTEREST_API ?? "https://api.pinterest.com/v5").trim().replace(/\/$/, "");

export const pinterestConfigurado = () => Boolean(clienteId() && secreto());
export const redirectPinterest = () => `${sitio()}/api/pinterest/callback`;
export const pinterestEnSandbox = () => API().includes("sandbox");

export type ClaveTablero = "tarot" | "signos" | "rituales" | "luna" | "amor";
/** Los cinco tableros de cada cuenta (mismos textos que marketing/redes/pinterest/textos.md). */
export const TABLEROS: Record<IdiomaPinterest, Record<ClaveTablero, [string, string]>> = {
  es: {
    tarot: ["Tarot: significado de las cartas", "Qué significa cada carta del tarot, tiradas fáciles y la carta del día gratis con Sibila."],
    signos: ["Horóscopo y signos del zodiaco", "Tu signo esta semana, rasgos de cada signo y compatibilidad. Horóscopo diario gratis."],
    rituales: ["Rituales y velas", "Rituales simbólicos de amor, prosperidad, trabajo y abundancia: colores de velas, lazos y días para hacerlos."],
    luna: ["Luna y calendario lunar", "Fases de la luna, luna llena y luna nueva: qué hacer en cada una. Calendario lunar gratis."],
    amor: ["Amor y compatibilidad", "Compatibilidad de signos, endulzamientos simbólicos y lecturas de pareja."],
  },
  en: {
    tarot: ["Tarot card meanings", "What every tarot card means, easy spreads and a free card of the day with Sibila."],
    signos: ["Horoscope & zodiac signs", "Your sign this week, traits of every sign and compatibility. Free daily horoscope."],
    rituales: ["Rituals & candle magic", "Symbolic rituals for love, prosperity, work and abundance: candle colors, ribbons and the right days."],
    luna: ["Moon phases & lunar calendar", "Full moon, new moon and what to do in each phase. Free moon calendar."],
    amor: ["Love & compatibility", "Zodiac compatibility, symbolic sweetening rituals and relationship readings."],
  },
  tr: {
    tarot: ["Tarot kartlarının anlamları", "Her tarot kartının anlamı, kolay açılımlar ve Sibila ile ücretsiz günün kartı."],
    signos: ["Burçlar ve burç yorumları", "Bu hafta burcun, her burcun özellikleri ve burç uyumu. Ücretsiz günlük burç yorumu."],
    rituales: ["Ritüeller ve mumlar", "Aşk, bolluk, iş ve bereket için sembolik ritüeller: mum renkleri, kurdeleler ve doğru günler."],
    luna: ["Ay evreleri ve ay takvimi", "Dolunay, yeni ay ve her evrede ne yapılır. Ücretsiz ay takvimi."],
    amor: ["Aşk ve burç uyumu", "Burç uyumu, sembolik tatlandırma ritüelleri ve ilişki yorumları."],
  },
  ar: {
    tarot: ["معاني بطاقات التاروت", "معنى كل بطاقة تاروت، وطرق سحب سهلة، وبطاقة اليوم مجانًا مع سيبيلا."],
    signos: ["الأبراج وصفاتها", "برجك هذا الأسبوع، وصفات كل برج، والتوافق بين الأبراج. الأبراج اليومية مجانًا."],
    rituales: ["الطقوس والشموع", "طقوس رمزية للحب والرزق والعمل والوفرة: ألوان الشموع والأشرطة والأيام المناسبة."],
    luna: ["أطوار القمر وتقويم القمر", "البدر والمحاق وما يناسب كل طور. تقويم القمر مجانًا."],
    amor: ["الحب والتوافق", "توافق الأبراج، وطقس العسل الرمزي، وقراءات العلاقات."],
  },
  hi: {
    tarot: ["टैरो कार्ड के अर्थ", "हर टैरो कार्ड का अर्थ, आसान स्प्रेड और सिबिला के साथ मुफ़्त आज का कार्ड।"],
    signos: ["राशिफल और राशियाँ", "इस हफ़्ते आपकी राशि, हर राशि के गुण और राशि मिलान। मुफ़्त दैनिक राशिफल।"],
    rituales: ["अनुष्ठान और मोमबत्तियाँ", "प्रेम, समृद्धि, काम और प्रचुरता के लिए प्रतीकात्मक अनुष्ठान: मोमबत्ती के रंग, रिबन और सही दिन।"],
    luna: ["चंद्रमा की कलाएँ और चंद्र कैलेंडर", "पूर्णिमा, अमावस्या और हर कला में क्या करें। मुफ़्त चंद्र कैलेंडर।"],
    amor: ["प्रेम और राशि मिलान", "राशि मिलान, प्रतीकात्मक मधु अनुष्ठान और रिश्तों की रीडिंग।"],
  },
};
const CLAVES = Object.keys(TABLEROS.es) as ClaveTablero[];
export const esClaveTablero = (x: unknown): x is ClaveTablero => typeof x === "string" && (CLAVES as string[]).includes(x);

/** Enlace de autorización; el estado lleva el idioma de la cuenta que se conecta. */
export function urlAutorizacionPinterest(estado: string) {
  const q = new URLSearchParams({ client_id: clienteId(), redirect_uri: redirectPinterest(), response_type: "code", scope: SCOPES.join(","), state: estado });
  return `https://www.pinterest.com/oauth/?${q}`;
}

interface RespuestaToken {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  message?: string;
  error?: string;
}

async function pedirToken(campos: Record<string, string>) {
  // El canje de tokens va siempre a producción, también cuando las llamadas van al sandbox.
  const res = await fetch("https://api.pinterest.com/v5/oauth/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${clienteId()}:${secreto()}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(campos),
    cache: "no-store",
  });
  const d = (await res.json().catch(() => ({}))) as RespuestaToken;
  if (!res.ok || !d.access_token) throw new Error(`Pinterest token: ${d.message || d.error || res.status}`);
  return d as RespuestaToken & { access_token: string };
}

const vence = (s?: number) => new Date(Date.now() + (s ?? 2_592_000) * 1000).toISOString();

async function api<T>(token: string, ruta: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${API()}${ruta}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const d = (await res.json().catch(() => ({}))) as T & { message?: string; code?: number };
  if (!res.ok) throw new Error(`Pinterest ${ruta.split("?")[0]}: ${d.message ?? res.status}${d.code ? ` (código ${d.code})` : ""}`);
  return d;
}

/** Canjea el código, lee la cuenta, guarda el permiso y crea los tableros que falten. */
export async function conectarPinterest(admin: Admin, idioma: IdiomaPinterest, codigo: string) {
  const t = await pedirToken({ grant_type: "authorization_code", code: codigo, redirect_uri: redirectPinterest(), continuous_refresh: "true" });
  if (!t.refresh_token) throw new Error("Pinterest no entregó el permiso para renovar el acceso; vuelve a intentarlo.");
  const cuenta = await api<{ username?: string }>(t.access_token, "/user_account");
  const ahora = new Date().toISOString();
  const { error } = await admin
    .from("pinterest_cuentas")
    .upsert({ idioma, usuario: cuenta.username ?? null, refresh_token: t.refresh_token, access_token: t.access_token, expira_en: vence(t.expires_in), conectada_en: ahora, actualizado_en: ahora }, { onConflict: "idioma" });
  if (error) throw new Error(`guardar cuenta de Pinterest: ${error.message}`);
  const tableros = await asegurarTableros(admin, idioma, t.access_token);
  return { usuario: cuenta.username ?? null, tableros: Object.keys(tableros).length };
}

/** Acceso vigente de la cuenta de ese idioma (lo renueva si vence en menos de un día). */
async function tokenVigente(admin: Admin, idioma: IdiomaPinterest): Promise<string> {
  const { data: c } = await admin.from("pinterest_cuentas").select("*").eq("idioma", idioma).maybeSingle();
  if (!c) throw new Error(`Pinterest (${idioma}) no está conectado: usa «Conectar» en /admin/redes.`);
  if (c.access_token && c.expira_en && Date.parse(c.expira_en) - Date.now() > 86_400_000) return c.access_token;
  const t = await pedirToken({ grant_type: "refresh_token", refresh_token: c.refresh_token, continuous_refresh: "true" });
  await admin
    .from("pinterest_cuentas")
    .update({ access_token: t.access_token, expira_en: vence(t.expires_in), ...(t.refresh_token ? { refresh_token: t.refresh_token } : {}), actualizado_en: new Date().toISOString() })
    .eq("idioma", idioma);
  return t.access_token;
}

/** Crea los tableros que falten (reutiliza los que ya tengan el mismo nombre) y guarda clave → id. */
export async function asegurarTableros(admin: Admin, idioma: IdiomaPinterest, token?: string) {
  const acceso = token ?? (await tokenVigente(admin, idioma));
  const existentes = await api<{ items?: { id: string; name: string }[] }>(acceso, "/boards?page_size=100");
  const porNombre = new Map((existentes.items ?? []).map((b) => [b.name.trim().toLowerCase(), b.id]));
  const ids: Partial<Record<ClaveTablero, string>> = {};
  for (const clave of CLAVES) {
    const [nombre, descripcion] = TABLEROS[idioma][clave];
    ids[clave] = porNombre.get(nombre.toLowerCase()) ?? (await api<{ id: string }>(acceso, "/boards", { method: "POST", body: { name: nombre, description: descripcion, privacy: "PUBLIC" } })).id;
  }
  await admin.from("pinterest_cuentas").update({ tableros: ids, actualizado_en: new Date().toISOString() }).eq("idioma", idioma);
  return ids;
}

export async function cuentasPinterest(admin: Admin) {
  const { data } = await admin.from("pinterest_cuentas").select("idioma, usuario, tableros, conectada_en");
  return data ?? [];
}

export async function desconectarPinterest(admin: Admin, idioma: IdiomaPinterest) {
  await admin.from("pinterest_cuentas").delete().eq("idioma", idioma);
}

export interface DatosPin {
  titulo: string;
  descripcion: string;
  /** Página de miarcana.com a la que lleva el pin. */
  enlace: string | null;
  tablero: ClaveTablero;
  /** URL pública de la imagen (jpg/png) o del video (mp4). */
  medio: string;
}

const esVideo = (url: string) => /\.(mp4|mov|m4v)(\?|$)/i.test(url);
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sube el video a Pinterest (registro, subida directa y espera del procesamiento) y devuelve su media_id. */
async function subirVideo(token: string, url: string): Promise<string> {
  const reg = await api<{ media_id: string; upload_url: string; upload_parameters: Record<string, string> }>(token, "/media", { method: "POST", body: { media_type: "video" } });
  const archivo = await fetch(url, { cache: "no-store" });
  if (!archivo.ok) throw new Error(`No se pudo leer el video (${archivo.status}).`);
  const form = new FormData();
  for (const [k, v] of Object.entries(reg.upload_parameters)) form.append(k, v);
  form.append("file", new Blob([await archivo.arrayBuffer()], { type: "video/mp4" }), "video.mp4");
  const subida = await fetch(reg.upload_url, { method: "POST", body: form });
  if (!subida.ok) throw new Error(`Pinterest no aceptó la subida del video (${subida.status}).`);
  for (let i = 0; i < 40; i++) {
    const m = await api<{ status?: string }>(token, `/media/${reg.media_id}`);
    if (m.status === "succeeded") return reg.media_id;
    if (m.status === "failed") throw new Error("Pinterest no pudo procesar el video.");
    await espera(5000);
  }
  throw new Error("Pinterest tardó demasiado en procesar el video (temporal).");
}

/** Publica un pin en la cuenta de ese idioma y devuelve su id. */
export async function publicarPin(admin: Admin, idioma: IdiomaPinterest, d: DatosPin): Promise<string> {
  const token = await tokenVigente(admin, idioma);
  const { data: c } = await admin.from("pinterest_cuentas").select("tableros").eq("idioma", idioma).maybeSingle();
  let tableros = (c?.tableros ?? {}) as Partial<Record<ClaveTablero, string>>;
  if (!tableros[d.tablero]) tableros = await asegurarTableros(admin, idioma, token);
  const board_id = tableros[d.tablero];
  if (!board_id) throw new Error(`No hay tablero «${d.tablero}» en Pinterest (${idioma}).`);
  const media_source = esVideo(d.medio)
    ? { source_type: "video_id", media_id: await subirVideo(token, d.medio), cover_image_key_frame_time: 1 }
    : { source_type: "image_url", url: d.medio };
  const pin = await api<{ id: string }>(token, "/pins", {
    method: "POST",
    body: {
      board_id,
      title: d.titulo.slice(0, 100),
      description: d.descripcion.slice(0, 500),
      alt_text: d.titulo.slice(0, 500),
      ...(d.enlace ? { link: d.enlace } : {}),
      media_source,
    },
  });
  return pin.id;
}
