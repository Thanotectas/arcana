import "server-only";
import { idPaginaDeIdioma, resolverPagina, tokenPaginaDeIdioma, type PaginaResuelta } from "./pagina";

/**
 * Publicación en Instagram con la API Graph de Meta. Mismo flujo que usa Thanotectas: crear el contenedor, esperar a
 * que Meta lo procese y publicar.
 *
 * Una cuenta de Instagram por idioma, cada una vinculada a la página de Facebook de ese idioma (de ahí sale su token):
 * - árabe: @miarcana.oficial (IG_USER_ID), la cuenta de siempre, vinculada a la página que sea (hoy «Mi Arcana عربي»);
 * - español: la vinculada a «Mi Arcana» (@miarcana.es), si no es la de árabe;
 * - hindi: la vinculada a «Mi Arcana India» (@miarcana.india).
 * Sin idioma se usa la de árabe, como antes.
 */
const API = "https://graph.facebook.com/v25.0";

export type IdiomaInstagram = "es" | "ar" | "hi" | "tr" | "en";

export function instagramConfigurado() {
  return Boolean(process.env.IG_USER_ID && process.env.IG_PAGE_TOKEN);
}

const tokenPrincipal = () => (process.env.IG_PAGE_TOKEN || process.env.META_PAGE_TOKEN || process.env.FB_PAGE_TOKEN || "").trim();

/** Las páginas con token (principal = español, y las de idioma) con el Instagram que tiene vinculado cada una. */
async function paginasConInstagram(): Promise<{ idioma: IdiomaInstagram; pagina: PaginaResuelta }[]> {
  const candidatas: { idioma: IdiomaInstagram; token: string; id?: string }[] = [
    { idioma: "es", token: tokenPrincipal() },
    { idioma: "ar", token: tokenPaginaDeIdioma("ar"), id: idPaginaDeIdioma("ar") },
    { idioma: "hi", token: tokenPaginaDeIdioma("hi"), id: idPaginaDeIdioma("hi") },
    { idioma: "tr", token: tokenPaginaDeIdioma("tr"), id: idPaginaDeIdioma("tr") },
    // @miarcana.english, vinculada a la página «Mi Arcana English».
    { idioma: "en", token: tokenPaginaDeIdioma("en"), id: idPaginaDeIdioma("en") },
  ];
  const resueltas = await Promise.all(
    candidatas.filter((c) => c.token).map(async (c) => ({ idioma: c.idioma, pagina: await resolverPagina(c.token, c.id).catch(() => null) })),
  );
  return resueltas.filter((r): r is { idioma: IdiomaInstagram; pagina: PaginaResuelta } => Boolean(r.pagina));
}

/** Cuenta de Instagram de un idioma y el token de la página a la que está vinculada (null si ese idioma no tiene). */
export async function cuentaInstagram(idioma?: IdiomaInstagram): Promise<{ ig: string; token: string } | null> {
  const deArabe = process.env.IG_USER_ID;
  const paginas = await paginasConInstagram();
  if (!idioma || idioma === "ar") {
    if (!deArabe) return null;
    return { ig: deArabe, token: paginas.find((p) => p.pagina.instagram === deArabe)?.pagina.token ?? tokenPrincipal() };
  }
  const p = paginas.find((x) => x.idioma === idioma);
  const ig = p?.pagina.instagram;
  // Mientras @miarcana.oficial siga vinculada a «Mi Arcana», el español no tiene cuenta propia: no se publica.
  if (!p || !ig || ig === deArabe) return null;
  return { ig, token: p.pagina.token };
}

/** ¿Hay cuenta de Instagram para ese idioma? */
export async function instagramDeIdioma(idioma: string) {
  if (idioma !== "es" && idioma !== "ar" && idioma !== "hi") return false;
  return Boolean(await cuentaInstagram(idioma).catch(() => null));
}

async function cuentaOError(idioma?: IdiomaInstagram) {
  const c = await cuentaInstagram(idioma);
  if (!c) throw new Error(`Instagram: no hay cuenta vinculada para ${idioma ?? "ar"}`);
  return c;
}

async function llamar(ruta: string, params: Record<string, string>, metodo: "GET" | "POST" = "POST", token = tokenPrincipal()) {
  const cuerpo = new URLSearchParams(params);
  const url = metodo === "GET" ? `${API}/${ruta}?${cuerpo}` : `${API}/${ruta}`;
  const res = await fetch(url, {
    method: metodo,
    // El token va en la cabecera: nunca en la URL (quedaría en los registros).
    headers: { Authorization: `Bearer ${token}` },
    body: metodo === "POST" ? cuerpo : undefined,
    cache: "no-store",
  });
  const datos = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: { message?: string; code?: number } };
  if (!res.ok || datos.error) {
    const e = datos.error;
    throw new Error(`Instagram ${ruta.split("/").pop()}: ${e?.message ?? res.status}${e?.code ? ` (código ${e.code})` : ""}`);
  }
  return datos;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Publica una imagen (JPEG o PNG en una URL pública) y devuelve el id de la publicación. */
export async function publicarImagen(urlImagen: string, texto: string, idioma?: IdiomaInstagram): Promise<string> {
  const { ig, token } = await cuentaOError(idioma);
  const contenedor = await llamar(`${ig}/media`, { image_url: urlImagen, caption: texto }, "POST", token);
  const id = String(contenedor.id ?? "");
  if (!id) throw new Error("Instagram media: sin id de contenedor");

  // Las imágenes suelen estar listas al instante; esperamos hasta ~1 minuto.
  for (let i = 0; i < 12; i++) {
    const estado = await llamar(id, { fields: "status_code" }, "GET", token);
    if (estado.status_code === "FINISHED") break;
    if (estado.status_code === "ERROR" || estado.status_code === "EXPIRED") {
      throw new Error(`Instagram: el contenedor quedó en ${estado.status_code}`);
    }
    await esperar(5000);
  }

  const publicada = await llamar(`${ig}/media_publish`, { creation_id: id }, "POST", token);
  return String(publicada.id ?? "");
}

/**
 * Publica un Reel (video MP4 en una URL pública). Meta procesa el video antes
 * de publicarlo: puede tardar de 30 segundos a un par de minutos.
 */
export async function publicarReel(urlVideo: string, texto: string, idioma?: IdiomaInstagram): Promise<string> {
  const { ig, token } = await cuentaOError(idioma);
  const contenedor = await llamar(`${ig}/media`, { media_type: "REELS", video_url: urlVideo, caption: texto, share_to_feed: "true", thumb_offset: "3000" }, "POST", token);
  const id = String(contenedor.id ?? "");
  if (!id) throw new Error("Instagram media: sin id de contenedor del reel");
  let listo = false;
  for (let i = 0; i < 36; i++) {
    await esperar(5000);
    const estado = await llamar(id, { fields: "status_code" }, "GET", token);
    if (estado.status_code === "FINISHED") {
      listo = true;
      break;
    }
    if (estado.status_code === "ERROR" || estado.status_code === "EXPIRED") throw new Error(`Instagram: el reel quedó en ${estado.status_code}`);
  }
  if (!listo) throw new Error("Instagram: el reel no terminó de procesarse a tiempo");
  const publicada = await llamar(`${ig}/media_publish`, { creation_id: id }, "POST", token);
  return String(publicada.id ?? "");
}

/** Espera a que Meta termine de procesar un contenedor (hasta ~`intentos` × 5 s). */
async function esperarContenedor(id: string, intentos: number, token: string) {
  for (let i = 0; i < intentos; i++) {
    const estado = await llamar(id, { fields: "status_code" }, "GET", token);
    if (estado.status_code === "FINISHED") return;
    if (estado.status_code === "ERROR" || estado.status_code === "EXPIRED") throw new Error(`Instagram: el contenedor quedó en ${estado.status_code}`);
    await esperar(5000);
  }
  throw new Error("Instagram: el contenedor no terminó de procesarse a tiempo");
}

/** Publica una historia con una imagen 9:16 (URL pública). */
export async function publicarHistoria(urlImagen: string, idioma?: IdiomaInstagram): Promise<string> {
  const { ig, token } = await cuentaOError(idioma);
  const contenedor = await llamar(`${ig}/media`, { media_type: "STORIES", image_url: urlImagen }, "POST", token);
  const id = String(contenedor.id ?? "");
  if (!id) throw new Error("Instagram media: sin id de contenedor de la historia");
  await esperarContenedor(id, 12, token);
  const publicada = await llamar(`${ig}/media_publish`, { creation_id: id }, "POST", token);
  return String(publicada.id ?? "");
}

/** Publica un carrusel de 2 a 10 imágenes (URLs públicas) con su texto. */
export async function publicarCarrusel(urlsImagenes: string[], texto: string, idioma?: IdiomaInstagram): Promise<string> {
  const { ig, token } = await cuentaOError(idioma);
  if (urlsImagenes.length < 2 || urlsImagenes.length > 10) throw new Error("Instagram: un carrusel lleva de 2 a 10 imágenes");
  const hijos: string[] = [];
  for (const url of urlsImagenes) {
    const hijo = await llamar(`${ig}/media`, { image_url: url, is_carousel_item: "true" }, "POST", token);
    if (!hijo.id) throw new Error("Instagram media: sin id de una lámina del carrusel");
    hijos.push(String(hijo.id));
  }
  for (const h of hijos) await esperarContenedor(h, 12, token);
  const contenedor = await llamar(`${ig}/media`, { media_type: "CAROUSEL", children: hijos.join(","), caption: texto }, "POST", token);
  const id = String(contenedor.id ?? "");
  if (!id) throw new Error("Instagram media: sin id del carrusel");
  await esperarContenedor(id, 24, token);
  const publicada = await llamar(`${ig}/media_publish`, { creation_id: id }, "POST", token);
  return String(publicada.id ?? "");
}
