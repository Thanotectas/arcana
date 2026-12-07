"use server";

import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { BUCKET, asegurarBucket } from "@/lib/redes/reel";
import { adjuntarVideo } from "@/lib/redes/programados";

/** Nombre de archivo seguro para la ruta del bucket (sin carpetas ni caracteres raros). */
function limpio(nombre: string) {
  return nombre.replace(/[^\w.-]+/g, "-").slice(0, 120);
}

/** Permiso para subir un MP4 directo al almacenamiento (hasta 50 MB), con su nombre original. */
export async function accionPermisoSubida(nombre: string): Promise<{ ruta?: string; token?: string; error?: string }> {
  await requerirAdmin();
  if (!/\.mp4$/i.test(nombre)) return { error: `${nombre}: debe ser MP4.` };
  const admin = getSupabaseAdmin();
  try {
    await asegurarBucket(admin);
    const ruta = `programados/${Date.now()}-${limpio(nombre)}`;
    const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(ruta);
    if (error || !data) return { error: error?.message ?? "No se pudo preparar la subida." };
    return { ruta, token: data.token };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo preparar la subida." };
  }
}

/** Ya subido: deja el video en todas las filas que esperan ese nombre de archivo. */
export async function accionAdjuntar(nombre: string, ruta: string): Promise<{ filas: number; error?: string }> {
  await requerirAdmin();
  if (!ruta.startsWith("programados/") || ruta.includes("..")) return { filas: 0, error: "Ruta no válida." };
  const admin = getSupabaseAdmin();
  const { data } = admin.storage.from(BUCKET).getPublicUrl(ruta);
  try {
    const filas = await adjuntarVideo(admin, nombre, data.publicUrl);
    revalidatePath("/admin/programados");
    return { filas };
  } catch (e) {
    return { filas: 0, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Reintentar (vuelve a «lista») o descartar una fila. */
export async function accionCambiarEstado(id: number, estado: "lista" | "descartada") {
  await requerirAdmin();
  const admin = getSupabaseAdmin();
  const cambio = estado === "lista" ? { estado, detalle: null } : { estado };
  await admin.from("videos_programados").update({ ...cambio, actualizado_en: new Date().toISOString() }).eq("id", id).in("estado", estado === "lista" ? ["error"] : ["esperando_video", "lista", "error"]);
  revalidatePath("/admin/programados");
}
