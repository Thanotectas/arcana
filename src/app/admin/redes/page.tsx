import type { Metadata } from "next";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { NOMBRE_TIPO, autoAprobar, fechaLargaEs, lunesDe, sumarDias, type PublicacionProgramada } from "@/lib/redes/calendario";
import { urlImagenPublicacion } from "@/lib/redes/publicar";
import { fechaBogota } from "@/lib/redes/carta-dia";
import { instagramConfigurado } from "@/lib/redes/instagram";
import { diagnosticoFacebook, facebookConfigurado } from "@/lib/redes/facebook";
import { TarjetaPublicacion, type PublicacionVista } from "@/components/admin/TarjetaPublicacion";
import { FormularioGenerar } from "@/components/admin/FormularioGenerar";
import { VistaReel } from "@/components/admin/VistaReel";
import { ProbarVoz } from "@/components/admin/ProbarVoz";
import { ConexionMeta } from "@/components/admin/ConexionMeta";
import { BotonMetricas } from "@/components/admin/BotonMetricas";
import { BotonesAutomaticas } from "@/components/admin/BotonesAutomaticas";
import { interacciones, promediosPorTipo, type MetricaRed } from "@/lib/redes/metricas";
import { diagnosticoMensajesInstagram, estadoSuscripcion, metaConfigurado, paginasIdiomaConToken } from "@/lib/redes/meta";
import { cuentaTiktok, tiktokConfigurado } from "@/lib/redes/tiktok";
import { vozConfigurada } from "@/lib/redes/voz";
import { cuentaYoutube, privacidadYoutube, youtubeConfigurado } from "@/lib/redes/youtube";
import { cuentasPinterest, IDIOMAS_PINTEREST, pinterestConfigurado, pinterestEnSandbox, redirectPinterest } from "@/lib/redes/pinterest";
import { BotonDesconectarYoutube, BotonShortDelDia, SubirYoutube } from "@/components/admin/SubirYoutube";
import { BotonDesconectarTiktok, BotonEstadosTiktok, PublicarTiktok, type FuenteTiktok } from "@/components/admin/PublicarTiktok";
import { PublicarReelMeta } from "@/components/admin/PublicarReelMeta";
import { Aviso } from "@/components/Aviso";

// Generar una semana (Sibila) o el reel de la carta del día puede tardar medio minuto o más.
export const maxDuration = 300;

export const metadata: Metadata = { title: "Agente de redes", robots: { index: false, follow: false } };

function vista(p: PublicacionProgramada): PublicacionVista {
  return {
    id: p.id,
    fecha: p.fecha,
    fechaTexto: fechaLargaEs(p.fecha),
    tipoNombre: NOMBRE_TIPO[p.tipo],
    etiqueta: p.etiqueta,
    titulo: p.titulo,
    extracto: p.extracto,
    texto: p.texto,
    redes: p.redes,
    estado: p.estado,
    detalle: p.detalle,
    resultados: p.resultados,
    imagen: urlImagenPublicacion(p),
  };
}

/** Panel del agente de redes: borradores por aprobar, programadas e historial. Solo administración. */
export default async function PaginaAdminRedes({ searchParams }: { searchParams: Promise<{ tiktok?: string; youtube?: string; pinterest?: string; motivo?: string }> }) {
  await requerirAdmin();
  const avisoTiktok = await searchParams;
  const hoy = fechaBogota();
  const desde = sumarDias(hoy, -14);
  const { data } = await getSupabaseAdmin()
    .from("publicaciones_programadas")
    .select("*")
    .gte("fecha", desde)
    .neq("estado", "descartada")
    .order("fecha")
    .limit(60);
  const todas = (data ?? []) as PublicacionProgramada[];
  const porAprobar = todas.filter((p) => p.estado === "borrador" && p.fecha >= hoy);
  const programadas = todas.filter((p) => (p.estado === "aprobada" || p.estado === "publicando") && p.fecha >= sumarDias(hoy, -2));
  const historial = todas.filter((p) => !porAprobar.includes(p) && !programadas.includes(p)).reverse();
  const [{ data: cartaDia }, diagnostico, { data: ultimasInteracciones }, suscripcion, { data: metricasData }, mensajesIg] = await Promise.all([
    getSupabaseAdmin().from("publicaciones_redes").select("red, tipo, fecha, estado, detalle, referencia").gte("fecha", sumarDias(hoy, -7)).order("fecha", { ascending: false }).order("tipo").limit(40),
    diagnosticoFacebook(),
    getSupabaseAdmin().from("interacciones_redes").select("id, red, tipo, remitente, texto, respuesta, estado, humano, detalle, creado_en").order("creado_en", { ascending: false }).limit(40),
    metaConfigurado() ? estadoSuscripcion() : Promise.resolve(null),
    getSupabaseAdmin().from("metricas_redes").select("*").gte("fecha", sumarDias(hoy, -14)).order("fecha", { ascending: false }).limit(80),
    metaConfigurado() ? diagnosticoMensajesInstagram() : Promise.resolve(null),
  ]);
  // Páginas por idioma («Mi Arcana عربي»…): sus comentarios llegan al mismo webhook si la página está conectada.
  const paginasIdioma = await Promise.all(paginasIdiomaConToken().map(async (idioma) => ({ idioma, estado: await estadoSuscripcion(idioma) })));
  const [youtube, { data: subidasYoutube }] = await Promise.all([
    youtubeConfigurado() ? cuentaYoutube(getSupabaseAdmin()) : Promise.resolve(null),
    getSupabaseAdmin().from("publicaciones_youtube").select("id, video_id, titulo, privacidad, estado, detalle, creado_en").order("creado_en", { ascending: false }).limit(8),
  ]);
  const pinterest = pinterestConfigurado() ? await cuentasPinterest(getSupabaseAdmin()) : [];
  const [tiktok, tiktokAr, { data: enviosTiktok }] = await Promise.all([
    tiktokConfigurado() ? cuentaTiktok(getSupabaseAdmin()) : Promise.resolve(null),
    tiktokConfigurado() ? cuentaTiktok(getSupabaseAdmin(), 2) : Promise.resolve(null),
    getSupabaseAdmin().from("publicaciones_tiktok").select("id, modo, titulo, privacidad, estado, post_id, detalle, cuenta, creado_en").order("creado_en", { ascending: false }).limit(10),
  ]);
  const fuentesTiktok: FuenteTiktok[] = [
    { valor: "carta", etiqueta: "Carta del día de hoy" },
    ...todas
      .filter((p) => (p.estado === "publicada" || p.estado === "aprobada") && p.fecha >= sumarDias(hoy, -3) && p.fecha <= hoy)
      .reverse()
      .map((p) => ({ valor: `pub:${p.id}`, etiqueta: `${fechaLargaEs(p.fecha)} · ${p.etiqueta}: ${p.titulo}`.slice(0, 90) })),
  ];
  const ESTADO_TIKTOK: Record<string, string> = { enviando: "Enviando", procesando: "TikTok lo está procesando", en_borradores: "En tus borradores de TikTok", publicada: "Publicado", error: "Error" };
  const metricas = (metricasData ?? []) as MetricaRed[];
  const porTipo = promediosPorTipo(metricas);
  const cifra = (n: number | null) => (n === null ? "—" : n.toLocaleString("es-CO"));
  const hora = (iso: string) => new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" }).format(new Date(iso));
  const lunes = lunesDe(hoy);
  const semanaActualCompleta = todas.some((p) => p.semana === lunes);
  const proximaLista = todas.some((p) => p.semana === sumarDias(lunes, 7));

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Agente de redes</h1>
        <p className="mt-2 text-texto-suave">
          Sibila escribe cada semana una publicación por día, cada una sobre una función de la app (lecturas, guías, signo, luna).{" "}
          {autoAprobar() ? "Salen solas: si una no te gusta, edítala o descártala antes de su día." : "Aquí apruebas, editas o descartas."} Salen a mediodía (hora de Bogotá) como reel en{" "}
          {instagramConfigurado() ? "Instagram" : <span className="text-peligro">Instagram (sin configurar)</span>} y{" "}
          {facebookConfigurado() ? "Facebook" : <span className="text-peligro">Facebook (sin configurar)</span>}. La carta del día sigue saliendo sola a las 7:00.
        </p>
        <div className="mt-4">
          <FormularioGenerar semanaActual={!semanaActualCompleta} proxima={!proximaLista} />
        </div>
      </div>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Carta del día en video</h2>
        <p className="text-sm text-texto-suave">
          Cada mañana la carta del día sale como reel de 10 segundos en Instagram y como video en Facebook, con la invitación a una tirada de tres cartas. Si el video falla, se publica la imagen de siempre.
        </p>
        <p className="text-sm text-texto-suave">
          {vozConfigurada() ? (
            <span className="text-exito">Voz de Sibila activa: los reels nuevos salen narrados (duran un poco más). Para oír la voz en un reel que ya existía, usa «Volver a generarlo».</span>
          ) : (
            <>Voz de Sibila sin configurar: agrega <code>ELEVENLABS_API_KEY</code> y <code>ELEVENLABS_VOICE_ID</code> en Vercel para que los reels salgan narrados.</>
          )}
        </p>
        <ProbarVoz />
        <VistaReel />

        <h3 className="pt-4 font-semibold">Automáticas</h3>
        <p className="text-sm text-texto-suave">
          Cada mañana sale también la <strong>historia</strong> de la carta del día (Instagram y Facebook) y los videos de ayer llegan solos a tus <strong>borradores de TikTok</strong> (y el kit con el texto para pegar, a tu correo). Los lunes sale el <strong>carrusel «Tu signo esta semana»</strong>, escrito por Sibila. Si algo ya salió, el botón no lo repite.
        </p>
        <BotonesAutomaticas />

        <h3 className="pt-4 font-semibold">Últimos 7 días</h3>
        {cartaDia?.length ? (
          <ul className="space-y-1 text-sm">
            {cartaDia.map((p) => (
              <li key={`${p.red}-${p.tipo}-${p.fecha}`} className="flex flex-wrap gap-x-3">
                <span className="w-24 text-texto-suave">{p.fecha}</span>
                <span className="w-24">{({ instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", correo: "Correo" } as Record<string, string>)[p.red] ?? p.red}</span>
                <span className="w-36 text-texto-suave">{({ carta_dia: "Carta del día", historia: "Historia", carrusel: "Carrusel", kit_tiktok: "Kit TikTok", kit_canal: "Kit canal", publicacion: "Publicación" } as Record<string, string>)[p.tipo] ?? p.tipo}</span>
                <span className={p.estado === "publicada" ? "text-exito" : p.estado === "error" ? "text-peligro" : "text-oro-suave"}>{p.estado}</span>
                {p.tipo === "carrusel" && p.estado === "publicada" && p.red === "instagram" ? (
                  <a href={`/api/redes/carrusel?semana=${p.fecha}&n=0`} target="_blank" rel="noreferrer" className="text-xs text-violeta-suave underline">ver láminas</a>
                ) : null}
                {p.detalle && <span className="basis-full text-xs text-peligro">{p.detalle}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-texto-suave">Aún no hay publicaciones registradas.</p>
        )}

        <h3 className="pt-4 font-semibold">Diagnóstico de Facebook</h3>
        <div className="space-y-1 text-sm">
          <p>Página: {diagnostico.pagina ? `${diagnostico.nombrePagina ?? ""} (id ${diagnostico.pagina})` : <span className="text-peligro">sin identificar</span>}</p>
          <p>Token usado: {diagnostico.fuenteToken ?? <span className="text-peligro">ninguno</span>}{diagnostico.origen === "cuentas_del_usuario" ? " · es de usuario; se usa el de la página que administra" : diagnostico.origen === "token_de_pagina" ? " · token de página" : ""}</p>
          {diagnostico.error ? (
            <p className="text-peligro">{diagnostico.error}</p>
          ) : (
            <p className="text-exito">Arcana puede publicar en la página (si el token tiene pages_manage_posts).</p>
          )}
          {diagnostico.avisoId && <p className="text-xs text-oro-suave">{diagnostico.avisoId}</p>}
          {diagnostico.tokenDeUsuario && <p className="text-xs text-oro-suave">{`${diagnostico.fuenteToken} es un token de usuario: funciona, pero vence. Cámbialo por el token de la página (en el Explorador: 1337589612768238?fields=name,access_token).`}</p>}
        </div>
      </section>

      <section id="video-meta" className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Publicar un video en Instagram y Facebook</h2>
        <p className="text-sm text-texto-suave">
          Para los videos hechos aparte (Gemini, Kling, montajes): sube el MP4 vertical (hasta 50 MB), pega el texto y sale ya como reel en Instagram y como video en la página de Facebook.
        </p>
        <PublicarReelMeta fuentes={fuentesTiktok} />
      </section>

      <section id="tiktok" className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">TikTok</h2>
        {avisoTiktok.tiktok === "conectada" && <Aviso tipo="exito">TikTok quedó conectado.</Aviso>}
        {avisoTiktok.tiktok === "error" && <Aviso>{`No se pudo conectar TikTok: ${avisoTiktok.motivo ?? "error desconocido"}`}</Aviso>}
        {!tiktokConfigurado() ? (
          <p className="text-sm text-texto-suave">
            Falta configurar la app de TikTok: agrega <code>TIKTOK_CLIENT_KEY</code> y <code>TIKTOK_CLIENT_SECRET</code> en Vercel (developers.tiktok.com → tu app → Credentials).
          </p>
        ) : !tiktok ? (
          <div className="space-y-2">
            <p className="text-sm text-texto-suave">Conecta la cuenta de TikTok de Arcana para enviar los videos desde aquí. Entra con la cuenta de la marca cuando TikTok lo pida.</p>
            <a href="/api/tiktok/conectar" className="boton boton-primario">Conectar TikTok</a>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {tiktok.avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={tiktok.avatar} alt="" className="h-10 w-10 rounded-full border border-borde" />
              )}
              <p className="text-sm">
                Cuenta en español: <strong>{tiktok.nombre ?? "cuenta de TikTok"}</strong>
                {tiktok.usuario && <span className="text-texto-suave"> @{tiktok.usuario}</span>}
                {tiktok.refresh_expira_en && <span className="block text-xs text-texto-suave">{`El permiso vence el ${new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" }).format(new Date(tiktok.refresh_expira_en))}; antes de esa fecha, vuelve a conectar.`}</span>}
              </p>
              <BotonDesconectarTiktok cuenta={1} />
            </div>
            <p className="text-sm text-texto-suave">
              Mientras TikTok no apruebe la app, lo que se publique directo queda en privado (Solo yo): usa «Enviar a mis borradores» y termina de publicarlo en la app con un sonido en tendencia.
            </p>
            <PublicarTiktok fuentes={fuentesTiktok} directo={(tiktok.scopes ?? "").split(",").includes("video.publish")} cuentas={[{ id: 1, nombre: `Español${tiktok.usuario ? ` · @${tiktok.usuario}` : ""}` }, ...(tiktokAr ? [{ id: 2 as const, nombre: `Árabe${tiktokAr.usuario ? ` · @${tiktokAr.usuario}` : ""}` }] : [])]} />
            {(enviosTiktok ?? []).length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">Envíos recientes</h3>
                  <BotonEstadosTiktok />
                </div>
                <ul className="divide-y divide-borde text-sm">
                  {(enviosTiktok ?? []).map((e) => (
                    <li key={e.id} className="flex flex-wrap items-baseline gap-x-3 py-2">
                      <span className="w-28 text-texto-suave">{hora(e.creado_en)}</span>
                      <span className="w-24">{e.modo === "borrador" ? "Borrador" : "Directo"}{e.cuenta === 2 ? " · árabe" : ""}</span>
                      <span className={e.estado === "error" ? "text-peligro" : e.estado === "publicada" ? "text-exito" : ""}>{ESTADO_TIKTOK[e.estado] ?? e.estado}</span>
                      {e.privacidad && <span className="text-texto-suave">· {e.privacidad}</span>}
                      {e.estado === "error" && e.detalle && <span className="basis-full text-xs text-peligro">{e.detalle}</span>}
                      {e.titulo && <span className="basis-full truncate text-xs text-texto-suave">{e.titulo}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {tiktokConfigurado() && (
          <div className="space-y-2 rounded-2xl border border-borde p-4">
            <h3 className="font-semibold">Cuenta en árabe</h3>
            {tiktokAr ? (
              <div className="flex flex-wrap items-center gap-3">
                {tiktokAr.avatar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tiktokAr.avatar} alt="" className="h-10 w-10 rounded-full border border-borde" />
                )}
                <p className="text-sm">
                  Conectada: <strong>{tiktokAr.nombre ?? "cuenta de TikTok"}</strong>
                  {tiktokAr.usuario && <span className="text-texto-suave"> @{tiktokAr.usuario}</span>}
                  <span className="block text-xs text-texto-suave">Cada mañana le llega a sus borradores el reel de la carta del día en árabe. Para enviar otro video, elige «Árabe» arriba.</span>
                </p>
                <BotonDesconectarTiktok cuenta={2} />
              </div>
            ) : (
              <>
                <p className="text-sm text-texto-suave">
                  TikTok conecta la cuenta con la que tengas la sesión abierta. Antes de tocar el botón, abre tiktok.com en este navegador e inicia sesión con la cuenta en árabe (cierra la sesión de @{tiktok?.usuario ?? "la cuenta en español"} o cambia de cuenta).
                </p>
                <a href="/api/tiktok/conectar?cuenta=2" className="boton boton-secundario">Conectar la cuenta en árabe</a>
              </>
            )}
          </div>
        )}
      </section>

      <section id="youtube" className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">YouTube Shorts</h2>
        {avisoTiktok.youtube === "conectada" && <Aviso tipo="exito">YouTube quedó conectado.</Aviso>}
        {avisoTiktok.youtube === "error" && <Aviso>{`No se pudo conectar YouTube: ${avisoTiktok.motivo ?? "error desconocido"}`}</Aviso>}
        {!youtubeConfigurado() ? (
          <p className="text-sm text-texto-suave">
            Falta configurar Google: agrega <code>YOUTUBE_CLIENT_ID</code> y <code>YOUTUBE_CLIENT_SECRET</code> en Vercel (Google Cloud → Credenciales → cliente OAuth de aplicación web).
          </p>
        ) : !youtube ? (
          <div className="space-y-2">
            <p className="text-sm text-texto-suave">Conecta el canal de YouTube de Arcana. Entra con la cuenta de Google dueña del canal.</p>
            <a href="/api/youtube/conectar" className="boton boton-primario">Conectar YouTube</a>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {youtube.avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={youtube.avatar} alt="" className="h-10 w-10 rounded-full border border-borde" />
              )}
              <p className="text-sm">
                Conectado: <strong>{youtube.nombre ?? "canal de YouTube"}</strong>
                {youtube.usuario && <span className="text-texto-suave"> {youtube.usuario}</span>}
              </p>
              <BotonDesconectarYoutube />
            </div>
            {youtube.comentarios ? (
              <p className="text-sm text-texto-suave">
                Sibila responde los comentarios del canal (revisa cada 20 minutos
                {youtube.comentarios_revisados_en ? `; última vez ${new Date(youtube.comentarios_revisados_en).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" })}` : ""}). Las respuestas quedan en la lista de interacciones de abajo.
              </p>
            ) : (
              <Aviso>
                Para que Sibila responda los comentarios de YouTube, vuelve a conectar el canal: <a href="/api/youtube/conectar" className="underline">Conectar YouTube otra vez</a>. Google pedirá el permiso nuevo «ver, editar y borrar tus videos y comentarios» (si avisa que la app no está verificada, entra en «Configuración avanzada» → «Ir a Arcana»).
              </Aviso>
            )}
            <p className="text-sm text-texto-suave">
              Cada día a mediodía se sube solo el Short de la carta del día (privacidad: {privacidadYoutube() === "public" ? "público" : privacidadYoutube() === "unlisted" ? "no listado" : "privado"}). Mientras Google no apruebe la app, YouTube deja privado todo lo que se sube por API: después de subir, cámbialo a público en YouTube Studio.
            </p>
            <BotonShortDelDia />
            <SubirYoutube fuentes={fuentesTiktok} privacidad={privacidadYoutube()} />
            {(subidasYoutube ?? []).length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold">Subidos desde el panel</h3>
                <ul className="divide-y divide-borde text-sm">
                  {(subidasYoutube ?? []).map((v) => (
                    <li key={v.id} className="flex flex-wrap items-baseline gap-x-3 py-2">
                      <span className="w-28 text-texto-suave">{hora(v.creado_en)}</span>
                      <span className={v.estado === "error" ? "text-peligro" : v.estado === "subido" ? "text-exito" : ""}>{v.estado === "subido" ? "Subido" : v.estado === "error" ? "Error" : "Subiendo"}</span>
                      {v.video_id && (
                        <a href={`https://youtube.com/shorts/${v.video_id}`} target="_blank" rel="noreferrer" className="text-oro-suave underline">
                          Ver en YouTube
                        </a>
                      )}
                      <span className="basis-full truncate text-xs text-texto-suave">{v.titulo}</span>
                      {v.estado === "error" && v.detalle && <span className="basis-full text-xs text-peligro">{v.detalle}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <section id="pinterest" className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Pinterest</h2>
        {avisoTiktok.pinterest === "conectada" && <Aviso tipo="exito">{`Pinterest quedó conectado (${avisoTiktok.motivo ?? ""}).`}</Aviso>}
        {avisoTiktok.pinterest === "error" && <Aviso>{`No se pudo conectar Pinterest: ${avisoTiktok.motivo ?? "error desconocido"}`}</Aviso>}
        {!pinterestConfigurado() ? (
          <p className="text-sm text-texto-suave">
            Falta configurar Pinterest: agrega <code>PINTEREST_APP_ID</code> y <code>PINTEREST_APP_SECRET</code> en Vercel (developers.pinterest.com → la app de Arcana). La dirección de retorno de la app es <code>{redirectPinterest()}</code>.
          </p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-texto-suave">
              Una cuenta de empresa por idioma. Antes de cada «Conectar», entra a pinterest.com con la cuenta de ese idioma (o cierra sesión y entra con ella): Pinterest autoriza la cuenta que tenga la sesión abierta. Al conectar se crean sus cinco tableros.
              {pinterestEnSandbox() && " Modo de prueba (sandbox): los pines solo los ves tú hasta que Pinterest apruebe el acceso estándar."}
            </p>
            <ul className="space-y-2 text-sm">
              {IDIOMAS_PINTEREST.map((idioma) => {
                const c = pinterest.find((x) => x.idioma === idioma);
                return (
                  <li key={idioma} className="flex flex-wrap items-center gap-3">
                    <span className="w-8 font-semibold uppercase">{idioma}</span>
                    {c ? (
                      <span>
                        Conectada: <strong>@{c.usuario ?? "?"}</strong>
                        <span className="text-texto-suave"> · {Object.keys((c.tableros ?? {}) as object).length} tableros</span>
                      </span>
                    ) : (
                      <span className="text-texto-suave">Sin conectar</span>
                    )}
                    <a href={`/api/pinterest/conectar?idioma=${idioma}`} className="boton boton-secundario">
                      {c ? "Reconectar" : "Conectar"}
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="text-sm text-texto-suave">Los pines salen de /admin/programados (red «pinterest»), con su enlace al sitio y su tablero.</p>
          </div>
        )}
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Sibila en comentarios y mensajes</h2>
        <p className="text-sm text-texto-suave">
          Cuando alguien comenta una publicación (por ejemplo su signo) o escribe por mensaje directo en Instagram o Facebook, Sibila responde con una línea personal y la invitación a la carta del día. Si piden hablar con una persona, llega un correo. Topes: 200 comentarios y 150 mensajes al día.
        </p>
        {!metaConfigurado() ? (
          <p className="text-sm text-peligro">Falta META_PAGE_TOKEN (o FB_PAGE_TOKEN) en Vercel.</p>
        ) : suscripcion?.error ? (
          <p className="text-sm text-peligro">
            {suscripcion.pagina ? `Página «${suscripcion.pagina.nombre ?? suscripcion.pagina.id}» encontrada, pero no` : "No"} se pudo leer la suscripción: {suscripcion.error}
          </p>
        ) : suscripcion?.suscrita ? (
          <p className="text-sm text-exito">
            Página conectada{suscripcion.pagina?.nombre ? ` («${suscripcion.pagina.nombre}»` : ""}{suscripcion.pagina?.nombre ? (suscripcion.pagina.instagram ? ", con Instagram vinculado)" : ", sin Instagram vinculado)") : ""}: avisos de comentarios y mensajes activos{process.env.REDES_RESPUESTAS === "0" ? " (respuestas apagadas con REDES_RESPUESTAS=0)" : ""}.
          </p>
        ) : (
          <p className="text-sm text-oro-suave">
            {suscripcion?.campos.length
              ? `Suscrita en parte: ${suscripcion.campos.includes("feed") ? "comentarios ✓" : "comentarios ✗"} · ${suscripcion.campos.includes("messages") ? "mensajes ✓" : "mensajes ✗"}.`
              : "La página aún no está suscrita a los avisos."}
          </p>
        )}
        {suscripcion?.tokenDeUsuario && <p className="text-xs text-oro-suave">META_PAGE_TOKEN es un token de usuario: funciona, pero vence. Cámbialo por el token de la página.</p>}
        {mensajesIg && (
          <p className={`text-sm ${mensajesIg.ok ? "text-exito" : "text-peligro"}`}>
            Mensajes directos de Instagram:{" "}
            {mensajesIg.ok
              ? `la app los puede leer (${mensajesIg.conversaciones} conversaciones recientes). Si aun así no llegan avisos, falta suscribir el campo «messages» del objeto Instagram en los webhooks de la app.`
              : `Meta no da acceso: ${mensajesIg.error}`}
          </p>
        )}
        {metaConfigurado() && <ConexionMeta suscrita={Boolean(suscripcion?.suscrita)} />}
        {!paginasIdiomaConToken().includes("ar") && (
          <p className="rounded-xl border border-borde p-3 text-sm text-oro-suave">
            Página en árabe («Mi Arcana عربي»): falta FB_PAGE_TOKEN_AR en Vercel (token de esa página, de la app «Thanotectas Automation»). Sin él, Sibila no ve sus comentarios.
          </p>
        )}
        {paginasIdioma.map(({ idioma, estado }) => (
          <div key={idioma} className="space-y-2 rounded-xl border border-borde p-3">
            <p className={`text-sm ${estado.suscrita ? "text-exito" : estado.error ? "text-peligro" : "text-oro-suave"}`}>
              Página {idioma === "ar" ? "en árabe" : idioma === "tr" ? "en turco" : idioma === "en" ? "en inglés" : "en hindi"}{estado.pagina?.nombre ? ` «${estado.pagina.nombre}»` : ""}{estado.pagina ? (estado.pagina.instagram ? " (Instagram vinculado ✓)" : " (sin Instagram vinculado)") : ""}:{" "}
              {estado.error
                ? `no se pudo leer la suscripción: ${estado.error}`
                : estado.suscrita
                  ? "Sibila responde sus comentarios y mensajes."
                  : estado.campos.length
                    ? `suscrita en parte (${estado.campos.includes("feed") ? "comentarios ✓" : "comentarios ✗"} · ${estado.campos.includes("messages") ? "mensajes ✓" : "mensajes ✗"}).`
                    : "aún no está conectada: Sibila no ve sus comentarios."}
            </p>
            <ConexionMeta suscrita={estado.suscrita} idioma={idioma} nombre={estado.pagina?.nombre} />
          </div>
        ))}
        <h3 className="pt-3 font-semibold">Últimas interacciones</h3>
        {ultimasInteracciones?.length ? (
          <ul className="space-y-2 text-sm">
            {ultimasInteracciones.map((i) => (
              <li key={i.id} className="rounded-xl border border-borde p-3">
                <p className="text-xs text-texto-suave">
                  {hora(i.creado_en)} · {i.red === "instagram" ? "Instagram" : i.red === "youtube" ? "YouTube" : "Facebook"} · {i.tipo}{i.remitente ? ` · ${i.remitente}` : ""} ·{" "}
                  <span className={i.estado === "respondida" ? "text-exito" : i.estado === "error" ? "text-peligro" : "text-oro-suave"}>{i.estado}</span>
                  {i.humano ? " · pide persona" : ""}
                </p>
                <p className="mt-1">{i.texto}</p>
                {i.respuesta && <p className="mt-1 text-violeta-suave">Sibila: {i.respuesta}</p>}
                {i.detalle && <p className="mt-1 text-xs text-texto-suave">{i.detalle}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-texto-suave">Aún no hay comentarios ni mensajes registrados.</p>
        )}
      </section>

      <section className="tarjeta space-y-4 p-5">
        <h2 className="font-display text-2xl font-semibold">Rendimiento (últimos 14 días)</h2>
        <p className="text-sm text-texto-suave">
          Cifras de Meta de cada publicación, actualizadas cada mediodía. Interacciones = me gusta + comentarios + guardados + compartidos. Las vistas, el alcance y los guardados de Instagram necesitan el permiso instagram_manage_insights en el token.
        </p>
        <BotonMetricas />
        {porTipo.length > 0 && (
          <div>
            <h3 className="font-semibold">Qué funciona mejor</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {porTipo.map((t, i) => (
                <li key={t.tipo} className="flex flex-wrap gap-x-3">
                  <span className="w-6 text-texto-suave">{i + 1}.</span>
                  <span className="min-w-48 font-medium">{t.tipo}</span>
                  <span className="text-oro-suave">{t.interacciones} interacciones por publicación</span>
                  <span className="text-texto-suave">{t.vistas !== null ? `${cifra(t.vistas)} vistas en promedio · ` : ""}{t.publicaciones} publicaciones</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {metricas.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-texto-suave">
                <tr>
                  <th className="py-2 pr-3 font-normal">Fecha</th>
                  <th className="py-2 pr-3 font-normal">Publicación</th>
                  <th className="py-2 pr-3 font-normal">Red</th>
                  <th className="py-2 pr-3 text-right font-normal">Vistas</th>
                  <th className="py-2 pr-3 text-right font-normal">Me gusta</th>
                  <th className="py-2 pr-3 text-right font-normal">Coment.</th>
                  <th className="py-2 pr-3 text-right font-normal">Guard.</th>
                  <th className="py-2 pr-3 text-right font-normal">Compart.</th>
                  <th className="py-2 text-right font-normal">Total</th>
                </tr>
              </thead>
              <tbody>
                {metricas.map((m) => (
                  <tr key={m.id} className="border-t border-borde" title={m.detalle ?? undefined}>
                    <td className="py-2 pr-3 text-texto-suave">{m.fecha.slice(5)}</td>
                    <td className="py-2 pr-3">{m.tipo}{m.formato ? <span className="text-texto-suave"> · {m.formato}</span> : null}</td>
                    <td className="py-2 pr-3">{m.red === "instagram" ? "IG" : m.red === "youtube" ? "YT" : "FB"}</td>
                    <td className="py-2 pr-3 text-right">{cifra(m.vistas)}</td>
                    <td className="py-2 pr-3 text-right">{cifra(m.me_gusta)}</td>
                    <td className="py-2 pr-3 text-right">{cifra(m.comentarios)}</td>
                    <td className="py-2 pr-3 text-right">{cifra(m.guardados)}</td>
                    <td className="py-2 pr-3 text-right">{cifra(m.compartidos)}</td>
                    <td className="py-2 text-right font-semibold text-oro-suave">{interacciones(m)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-texto-suave">Aún no hay cifras. Pulsa «Actualizar cifras ahora» o espera al mediodía.</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">Por aprobar <span className="text-base text-texto-suave">({porAprobar.length})</span></h2>
        {porAprobar.length ? porAprobar.map((p) => <TarjetaPublicacion key={p.id} p={vista(p)} />) : <p className="text-sm text-texto-suave">No hay borradores pendientes. Los de la próxima semana se generan solos el viernes.</p>}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">Programadas <span className="text-base text-texto-suave">({programadas.length})</span></h2>
        {programadas.length ? programadas.map((p) => <TarjetaPublicacion key={p.id} p={vista(p)} />) : <p className="text-sm text-texto-suave">Nada programado todavía.</p>}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">Últimos 14 días</h2>
        {historial.length ? historial.map((p) => <TarjetaPublicacion key={p.id} p={vista(p)} />) : <p className="text-sm text-texto-suave">Aún no se ha publicado nada desde el agente.</p>}
      </section>
    </div>
  );
}
