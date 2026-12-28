"use server";

import { redirect } from "next/navigation";
import { crearLectura, manejarError, usuarioActual, type EstadoAccion } from "@/lib/lecturas/crear";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPerfil } from "@/lib/dal";
import { COSTOS } from "@/lib/creditos";
import { getIdioma } from "@/lib/i18n/servidor";
import { LOCALE_INTL } from "@/lib/i18n/idiomas";
import { tipoImagenReal, zonaHorariaValida } from "@/lib/seguridad";
import { FRASES_LAZO, TEXTOS_ENDULZAMIENTO, esIntencionEndulzamiento } from "./textos";
import { imagenEndulzamiento, proximoViernes } from "./imagen";

const TAMANO_MAX = 4 * 1024 * 1024;
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Solo letras, espacios y signos de un nombre (nada de enlaces ni marcas). */
const limpiarNombre = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .replace(/[^\p{L}\p{M}\s'.-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 28);

/**
 * Endulzamiento: la foto (bucket privado «palmas»), los nombres, la intención y la frase del lazo. Se arma la imagen
 * del ritual, se guarda junto a la foto y la lectura (Sibila escribe cómo hacerlo) queda con la cita del viernes.
 */
export async function accionEndulzamiento(_prev: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const { user } = await usuarioActual();
  const idioma = await getIdioma();
  const t = TEXTOS_ENDULZAMIENTO[idioma];
  const foto = formData.get("foto");
  const intencion = String(formData.get("intencion") ?? "dulzura");
  const frase = Number(formData.get("frase") ?? 0);
  const nombres = [limpiarNombre(formData.get("nombre1")), limpiarNombre(formData.get("nombre2"))].filter(Boolean);
  if (!esIntencionEndulzamiento(intencion)) return { error: t.errores.imagen };
  if (!Number.isInteger(frase) || frase < 0 || frase >= FRASES_LAZO) return { error: t.errores.imagen };
  if (!(foto instanceof File) || foto.size === 0) return { error: t.errores.foto };
  if (!TIPOS.has(foto.type)) return { error: t.errores.formato };
  if (foto.size > TAMANO_MAX) return { error: t.errores.tamano };
  const real = tipoImagenReal(new Uint8Array(await foto.slice(0, 16).arrayBuffer()));
  if (!real || real !== foto.type) return { error: t.errores.formato };

  // Antes de gastar en la imagen: ¿le alcanza? (el cobro real lo hace crearLectura).
  const perfil = await getPerfil();
  if (perfil && !perfil.ilimitado && perfil.creditos < COSTOS.endulzamiento) return { error: "SIN_CREDITOS" };

  const zonaPerfil = perfil?.zona_horaria;
  const zona = zonaHorariaValida(zonaPerfil) ? zonaPerfil : "America/Bogota";
  const viernes = proximoViernes(zona);
  const fecha = viernes.toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: zona });
  const citaIso = viernes.toLocaleDateString("en-CA", { timeZone: zona });

  const bytes = Buffer.from(await foto.arrayBuffer());
  let imagen: Buffer;
  try {
    imagen = await imagenEndulzamiento({ foto: bytes, idioma, nombres, intencion, frase, fecha });
  } catch (e) {
    console.error("[endulzamiento] no se pudo armar la imagen", e);
    return { error: t.errores.imagen };
  }

  const admin = getSupabaseAdmin();
  const id0 = crypto.randomUUID();
  const extension = foto.type === "image/png" ? "png" : foto.type === "image/webp" ? "webp" : "jpg";
  const rutaFoto = `${user.id}/endulzamiento-${id0}.${extension}`;
  const rutaImagen = `${user.id}/endulzamiento-${id0}-ritual.jpg`;
  const [subidaFoto, subidaImagen] = await Promise.all([
    admin.storage.from("palmas").upload(rutaFoto, bytes, { contentType: foto.type, upsert: false }),
    admin.storage.from("palmas").upload(rutaImagen, imagen, { contentType: "image/jpeg", upsert: false }),
  ]);
  if (subidaFoto.error || subidaImagen.error) {
    console.error("[endulzamiento] subida fallida", subidaFoto.error ?? subidaImagen.error);
    await admin.storage.from("palmas").remove([rutaFoto, rutaImagen]);
    return { error: t.errores.subir };
  }

  let id: string;
  try {
    id = await crearLectura({
      tipo: "endulzamiento",
      titulo: nombres.length ? `Endulzamiento · ${nombres.join(" y ")}` : "Endulzamiento",
      entrada: { foto: rutaFoto, nombres, intencion, frase },
      resultado: { imagen: rutaImagen, cita: citaIso, fecha },
    });
  } catch (e) {
    await admin.storage.from("palmas").remove([rutaFoto, rutaImagen]);
    return manejarError(e);
  }
  redirect(`/lecturas/${id}`);
}
