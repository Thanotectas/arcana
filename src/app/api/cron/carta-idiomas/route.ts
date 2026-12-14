import { publicaIdiomaEn } from "@/lib/redes/idioma-red";
import { cronAutorizado, ejecutarRutas, respuestaOrquestador } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { instagramConfigurado, instagramDeIdioma, publicarReel, type IdiomaInstagram } from "@/lib/redes/instagram";
import { facebookConfigurado, paginaIdiomaConfigurada, publicarVideoFacebook } from "@/lib/redes/facebook";
import { reelCartaDelDia } from "@/lib/redes/reel";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { IDIOMAS_CARTA, textoCartaIdioma, textosReelIdioma, traducirCarta, type IdiomaCarta } from "@/lib/redes/carta-dia-idiomas";
import { publicarUnaVez, type Resultado } from "@/lib/redes/reservas";
import { enviarABorradores, tiktokListo } from "@/lib/redes/tiktok";

// Un reel por idioma que alguna cuenta necesite (árabe e hindi), cada uno con su voz: generar y que Meta los procese toma tiempo.
export const maxDuration = 300;

/**
 * Carta del día en turco, árabe e hindi (vercel.json, 06:00 UTC = 09:00 en Estambul y Riad, 11:30 en la India): un reel
 * aparte por idioma en las cuentas principales (según REDES_IDIOMAS) y en la página de Facebook de ese idioma
 * («Mi Arcana عربي», «Mi Arcana India», «Mi Arcana Türkiye»: FB_PAGE_TOKEN_AR / FB_PAGE_TOKEN_HI / FB_PAGE_TOKEN_TR), que lo lleva a su grupo. Si algo falla no se publica la imagen en español: ese día se omite y
 * queda el error en publicaciones_redes. CARTA_IDIOMAS (p. ej. «tr» o «tr,ar») limita los idiomas; «0» lo apaga.
 *
 * Sin ?idioma=, la ruta solo reparte: llama a ?idioma=tr, ?idioma=ar e ?idioma=hi en paralelo, cada una con sus 300 s
 * (generar dos reels con voz en una sola llamada pasaba del límite y el hindi quedaba sin publicar). El orquestador de la
 * mañana la vuelve a llamar: lo ya publicado se omite y lo que falló o quedó colgado se retoma.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  const config = (process.env.CARTA_IDIOMAS ?? "").trim();
  if (config === "0") return Response.json({ omitida: "apagada" });
  const activos = IDIOMAS_CARTA.filter((i) => !config || config.split(",").map((x) => x.trim()).includes(i));
  const pedido = new URL(request.url).searchParams.get("idioma");
  if (!pedido) return respuestaOrquestador(await ejecutarRutas(request, activos.map((i) => `/api/cron/carta-idiomas?idioma=${i}`)));
  const idiomas = activos.filter((i) => i === pedido);
  if (!idiomas.length) return Response.json({ omitida: `idioma_no_activo:${pedido}` });
  if (!instagramConfigurado() && !facebookConfigurado() && !idiomas.some((i) => paginaIdiomaConfigurada(i))) return Response.json({ error: "redes_sin_configurar" }, { status: 503 });

  const fecha = fechaBogota();
  const admin = getSupabaseAdmin();
  const resultados: Record<string, { instagram: Resultado; facebook: Resultado; pagina: Resultado; tiktok: Resultado }> = {};

  for (const idioma of idiomas as IdiomaCarta[]) {
    const tipo = `carta_dia_${idioma}` as const;
    // La traducción y el reel se preparan una sola vez por idioma, y solo si alguna red los necesita.
    let preparado: Promise<{ url: string; traduccion: Awaited<ReturnType<typeof traducirCarta>> }> | null = null;
    const preparar = () =>
      (preparado ??= (async () => {
        const traduccion = await traducirCarta(fecha, idioma);
        const url = await reelCartaDelDia(admin, fecha, { textos: textosReelIdioma(fecha, idioma, traduccion) });
        return { url, traduccion };
      })());
    // Instagram de cada idioma: árabe @miarcana.oficial, hindi @miarcana.india (el turco no tiene cuenta).
    const instagram: Resultado = instagramConfigurado() && (await instagramDeIdioma(idioma))
      ? await publicarUnaVez(admin, "instagram", tipo, fecha, async () => {
          const p = await preparar();
          return publicarReel(p.url, textoCartaIdioma(fecha, idioma, "instagram", p.traduccion), idioma as IdiomaInstagram);
        })
      : { omitida: "sin_configurar" };
    const facebook: Resultado = facebookConfigurado() && publicaIdiomaEn("facebook", idioma)
      ? await publicarUnaVez(admin, "facebook", tipo, fecha, async () => {
          const p = await preparar();
          return publicarVideoFacebook(p.url, textoCartaIdioma(fecha, idioma, "facebook", p.traduccion));
        })
      : { omitida: "sin_configurar" };
    // La página propia del idioma (con su grupo vinculado).
    const pagina: Resultado = paginaIdiomaConfigurada(idioma)
      ? await publicarUnaVez(admin, `facebook_${idioma}`, tipo, fecha, async () => {
          const p = await preparar();
          return publicarVideoFacebook(p.url, textoCartaIdioma(fecha, idioma, "facebook", p.traduccion), idioma);
        })
      : { omitida: "sin_configurar" };
    // TikTok en árabe: el reel llega a los borradores de esa cuenta (TikTok no deja publicarlo solo; se termina en la app).
    // Una sola vez por video y cuenta; REDES_TIKTOK_BORRADORES=0 lo apaga, como en la cuenta en español.
    let tiktok: Resultado = { omitida: "sin_configurar" };
    if (idioma === "ar" && process.env.REDES_TIKTOK_BORRADORES !== "0" && (await tiktokListo(admin, 2).catch(() => false))) {
      try {
        const p = await preparar();
        const r = await enviarABorradores(admin, [{ titulo: `Carta del día ${fecha} (árabe)`, video: p.url }], 2);
        tiktok = r.errores.length ? { error: r.errores[0] } : r.enviados.length ? { publicada: "borradores" } : { omitida: "ya_enviado" };
      } catch (e) {
        tiktok = { error: e instanceof Error ? e.message : String(e) };
      }
    }
    resultados[idioma] = { instagram, facebook, pagina, tiktok };
  }

  const fallo = Object.values(resultados).some((r) => "error" in r.instagram || "error" in r.facebook || "error" in r.pagina || "error" in r.tiktok);
  return Response.json({ fecha, resultados }, { status: fallo ? 502 : 200 });
}
