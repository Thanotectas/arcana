import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { TEXTOS_FIRASA } from "@/lib/firasa/textos";
import type { PropsVista } from ".";

/** La foto del rostro arriba de la lectura (enlace firmado de una hora: el bucket es privado). */
export async function VistaFirasa({ entrada, idioma }: PropsVista) {
  const ruta = String(entrada.foto ?? "");
  if (!ruta) return null;
  const { data } = await getSupabaseAdmin().storage.from("palmas").createSignedUrl(ruta, 3600);
  if (!data?.signedUrl) return null;
  return (
    <figure className="flex flex-col items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={data.signedUrl} alt={TEXTOS_FIRASA[idioma].tuRostro} className="h-56 w-44 rounded-[50%] border-2 border-oro/60 object-cover shadow-[0_0_40px_rgba(241,217,154,0.25)]" />
      <figcaption className="text-xs uppercase tracking-widest text-violeta-suave">{TEXTOS_FIRASA[idioma].tuRostro}</figcaption>
    </figure>
  );
}
