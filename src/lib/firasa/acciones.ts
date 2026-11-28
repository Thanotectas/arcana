"use server";

import { redirect } from "next/navigation";
import { crearLectura, manejarError, usuarioActual, type EstadoAccion } from "@/lib/lecturas/crear";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getIdioma } from "@/lib/i18n/servidor";
import { tipoImagenReal } from "@/lib/seguridad";
import { TEXTOS_FIRASA } from "./textos";

const TAMANO_MAX = 4 * 1024 * 1024;
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Firasa: una foto del rostro (bucket privado, como las palmas) y una pregunta opcional. Errores ya traducidos. */
export async function accionFirasa(_prev: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const { user } = await usuarioActual();
  const t = TEXTOS_FIRASA[await getIdioma()];
  const foto = formData.get("foto");
  const pregunta = String(formData.get("pregunta") ?? "").trim().slice(0, 300);
  if (!(foto instanceof File) || foto.size === 0) return { error: t.errores.foto };
  if (!TIPOS.has(foto.type)) return { error: t.errores.formato };
  if (foto.size > TAMANO_MAX) return { error: t.errores.tamano };
  const real = tipoImagenReal(new Uint8Array(await foto.slice(0, 16).arrayBuffer()));
  if (!real || real !== foto.type) return { error: t.errores.formato };

  const admin = getSupabaseAdmin();
  const extension = foto.type === "image/png" ? "png" : foto.type === "image/webp" ? "webp" : "jpg";
  const ruta = `${user.id}/firasa-${crypto.randomUUID()}.${extension}`;
  const { error: errorSubida } = await admin.storage.from("palmas").upload(ruta, foto, { contentType: foto.type, upsert: false });
  if (errorSubida) {
    console.error("[firasa] subida fallida", errorSubida);
    return { error: t.errores.subir };
  }
  let id: string;
  try {
    id = await crearLectura({ tipo: "firasa", titulo: pregunta ? `Firasa: ${pregunta}` : "Firasa", entrada: { foto: ruta, pregunta }, resultado: {} });
  } catch (e) {
    await admin.storage.from("palmas").remove([ruta]);
    return manejarError(e);
  }
  redirect(`/lecturas/${id}`);
}
