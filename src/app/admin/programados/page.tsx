import type { Metadata } from "next";
import Link from "next/link";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { SubirVideos } from "./SubirVideos";
import { BotonesFila } from "./BotonesFila";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Videos programados", robots: { index: false, follow: false } };

const ESTADO: Record<string, string> = {
  esperando_video: "⏳ falta el video",
  lista: "🕒 programada",
  publicando: "📤 publicando",
  publicada: "✅ publicada",
  error: "❌ error",
  descartada: "— descartada",
};
const DESTINO: Record<string, string> = {
  "instagram-es": "Instagram @miarcana.es",
  "instagram-ar": "Instagram @miarcana.oficial",
  "instagram-hi": "Instagram @miarcana.india",
  "facebook-es": "Facebook «Mi Arcana»",
  "facebook-ar": "Facebook «Mi Arcana - سيبيلا»",
  "facebook-hi": "Facebook «Mi Arcana India»",
  "facebook-tr": "Facebook (página en turco)",
  "facebook-en": "Facebook «Mi Arcana English»",
  "instagram-tr": "Instagram (cuenta en turco)",
  "youtube-es": "YouTube Shorts (español)",
  "youtube-ar": "YouTube Shorts (árabe)",
  "youtube-hi": "YouTube Shorts (hindi)",
  "youtube-tr": "YouTube Shorts (turco)",
  "youtube-en": "YouTube Shorts (inglés)",
};

/** Desde hace 3 días (para mostrar también lo recién publicado). */
function desdeHaceTresDias() {
  return new Date(Date.now() - 3 * 86_400_000).toISOString();
}

function hora(iso: string) {
  return new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" }).format(new Date(iso));
}

/** Videos hechos aparte, programados por red e idioma: se suben una vez y la app los publica a su hora. */
export default async function PaginaProgramados() {
  await requerirAdmin();
  const { data } = await getSupabaseAdmin().from("videos_programados").select("*").gte("publicar_en", desdeHaceTresDias()).order("publicar_en").limit(300);
  const filas = data ?? [];
  const esperados = [...new Set(filas.filter((f) => f.estado === "esperando_video" || f.estado === "lista" || f.estado === "error").map((f) => f.archivo))];
  const porArchivo = new Map<string, typeof filas>();
  for (const f of filas) porArchivo.set(f.archivo, [...(porArchivo.get(f.archivo) ?? []), f]);

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <Link href="/admin" className="text-sm text-oro-suave underline">← Administración</Link>
      <div>
        <h1 className="font-display text-4xl font-semibold">Videos programados</h1>
        <p className="mt-2 text-texto-suave">
          Cada video tiene sus destinos (Instagram y Facebook de cada idioma) con su texto y su hora de Bogotá. Sube los MP4 aquí una sola vez: la
          app los publica sola a su hora (Instagram, Facebook y Shorts de YouTube) (revisa cada 10 minutos). TikTok no entra aquí: TikTok no deja publicar solo.
        </p>
      </div>
      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Subir videos</h2>
        {esperados.length ? <SubirVideos esperados={esperados} /> : <p className="text-sm text-texto-suave">No hay publicaciones esperando video.</p>}
      </section>
      <section className="space-y-3">
        {[...porArchivo.entries()].map(([archivo, destinos]) => (
          <div key={archivo} className="tarjeta space-y-2 p-4">
            <p className="font-semibold">
              {archivo} {destinos.some((d) => d.video) ? <span className="text-xs text-exito">· video subido</span> : <span className="text-xs text-oro-suave">· falta subir el video</span>}
            </p>
            <ul className="divide-y divide-borde text-sm">
              {destinos.map((d) => (
                <li key={d.id} className="flex flex-wrap items-baseline gap-x-3 py-1.5">
                  <span className="w-44 text-texto-suave">{hora(d.publicar_en)}</span>
                  <span className="w-60">{DESTINO[`${d.red}-${d.idioma}`] ?? `${d.red} ${d.idioma}`}</span>
                  <span className={d.estado === "error" ? "text-peligro" : d.estado === "publicada" ? "text-exito" : ""}>{ESTADO[d.estado] ?? d.estado}</span>
                  <BotonesFila id={d.id} estado={d.estado} />
                  {d.estado === "error" && d.detalle && <span className="basis-full text-xs text-peligro">{d.detalle}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!filas.length && <p className="text-sm text-texto-suave">No hay videos programados.</p>}
      </section>
    </main>
  );
}
