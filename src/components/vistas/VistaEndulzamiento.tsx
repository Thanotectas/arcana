import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { TEXTOS_ENDULZAMIENTO } from "@/lib/endulzamiento/textos";
import type { PropsVista } from ".";

/** La imagen del ritual (enlace firmado de una hora: el bucket es privado), con su botón para descargarla. */
export async function VistaEndulzamiento({ resultado, idioma }: PropsVista) {
  const ruta = String(resultado.imagen ?? "");
  if (!ruta) return null;
  const t = TEXTOS_ENDULZAMIENTO[idioma];
  const almacen = getSupabaseAdmin().storage.from("palmas");
  const [{ data: ver }, { data: bajar }] = await Promise.all([
    almacen.createSignedUrl(ruta, 3600),
    almacen.createSignedUrl(ruta, 3600, { download: "endulzamiento-arcana.jpg" }),
  ]);
  if (!ver?.signedUrl) return null;
  return (
    <figure className="mx-auto flex w-full max-w-sm flex-col items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ver.signedUrl} alt={t.tuImagen} className="aspect-[9/16] w-full rounded-2xl border border-oro/40 object-cover shadow-[0_0_40px_rgba(241,217,154,0.2)]" />
      {bajar?.signedUrl && (
        <a href={bajar.signedUrl} className="boton boton-primario">
          {t.descargar}
        </a>
      )}
      <figcaption className="text-center text-xs text-texto-suave">{t.imprimir}</figcaption>
    </figure>
  );
}
