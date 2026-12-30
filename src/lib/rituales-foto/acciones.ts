"use server";

import { redirect } from "next/navigation";
import { crearLectura, manejarError, usuarioActual, type EstadoAccion } from "@/lib/lecturas/crear";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPerfil } from "@/lib/dal";
import { COSTOS } from "@/lib/creditos";
import { getIdioma } from "@/lib/i18n/servidor";
import { LOCALE_INTL } from "@/lib/i18n/idiomas";
import { tipoImagenReal, zonaHorariaValida } from "@/lib/seguridad";
import { proximasLunaciones } from "@/lib/astro/lunaciones";
import { TEMAS, imagenRitual, proximoDia } from "@/lib/endulzamiento/imagen";
import { FOCOS, TEXTOS_COMUN_RITUAL, TEXTOS_RITUAL, esRitualFoto, type RitualFoto } from "./textos";

const TAMANO_MAX = 4 * 1024 * 1024;
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

const limpiarNombre = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .replace(/[^\p{L}\p{M}\s'.-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 28);

/** El día del ritual: jueves (Júpiter) para la prosperidad, domingo (Sol) para el trabajo, la próxima luna creciente para la abundancia. */
function diaDelRitual(ritual: RitualFoto, zona: string): Date {
  if (ritual === "prosperidad") return proximoDia(zona, 4);
  if (ritual === "trabajo") return proximoDia(zona, 0);
  if (ritual === "amor") return proximoDia(zona, 5);
  if (ritual === "mensaje") return proximoDia(zona, 3);
  const creciente = proximasLunaciones(new Date(), 8).find((l) => l.fase === "creciente");
  return creciente ? new Date(creciente.fechaUtc) : proximoDia(zona, 1);
}

/** Ritual con foto (prosperidad, trabajo o abundancia): la foto, el nombre, el foco y la frase del lazo. */
export async function accionRitualFoto(_prev: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const { user } = await usuarioActual();
  const idioma = await getIdioma();
  const t = TEXTOS_COMUN_RITUAL[idioma];
  const ritual = String(formData.get("ritual") ?? "");
  if (!esRitualFoto(ritual)) return { error: t.errores.imagen };
  const foco = Number(formData.get("foco") ?? 0);
  const frase = Number(formData.get("frase") ?? 0);
  const nombre = limpiarNombre(formData.get("nombre"));
  const foto = formData.get("foto");
  if (!Number.isInteger(foco) || foco < 0 || foco > 2 || !Number.isInteger(frase) || frase < 0 || frase > 2) return { error: t.errores.imagen };
  if (!(foto instanceof File) || foto.size === 0) return { error: t.errores.foto };
  if (!TIPOS.has(foto.type)) return { error: t.errores.formato };
  if (foto.size > TAMANO_MAX) return { error: t.errores.tamano };
  const real = tipoImagenReal(new Uint8Array(await foto.slice(0, 16).arrayBuffer()));
  if (!real || real !== foto.type) return { error: t.errores.formato };

  const perfil = await getPerfil();
  if (perfil && !perfil.ilimitado && perfil.creditos < COSTOS.ritual_foto) return { error: "SIN_CREDITOS" };

  const zonaPerfil = perfil?.zona_horaria;
  const zona = zonaHorariaValida(zonaPerfil) ? zonaPerfil : "America/Bogota";
  const dia = diaDelRitual(ritual, zona);
  const fecha = dia.toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: zona });
  const citaIso = dia.toLocaleDateString("en-CA", { timeZone: zona });
  const ti = TEXTOS_RITUAL[ritual][idioma].imagen;

  const bytes = Buffer.from(await foto.arrayBuffer());
  let imagen: Buffer;
  try {
    imagen = await imagenRitual({
      foto: bytes,
      idioma,
      tema: TEMAS[ritual],
      etiqueta: ti.etiqueta,
      titulo: ti.titulo,
      subtitulo: nombre || undefined,
      frase: ti.frases[frase],
      cinta: ti.cinta[foco],
      cita: ti.cita.replace("{fecha}", fecha),
      pasos: ti.pasos,
    });
  } catch (e) {
    console.error("[ritual-foto] no se pudo armar la imagen", e);
    return { error: t.errores.imagen };
  }

  const admin = getSupabaseAdmin();
  const id0 = crypto.randomUUID();
  const extension = foto.type === "image/png" ? "png" : foto.type === "image/webp" ? "webp" : "jpg";
  const rutaFoto = `${user.id}/ritual-${ritual}-${id0}.${extension}`;
  const rutaImagen = `${user.id}/ritual-${ritual}-${id0}-ritual.jpg`;
  const [subidaFoto, subidaImagen] = await Promise.all([
    admin.storage.from("palmas").upload(rutaFoto, bytes, { contentType: foto.type, upsert: false }),
    admin.storage.from("palmas").upload(rutaImagen, imagen, { contentType: "image/jpeg", upsert: false }),
  ]);
  if (subidaFoto.error || subidaImagen.error) {
    console.error("[ritual-foto] subida fallida", subidaFoto.error ?? subidaImagen.error);
    await admin.storage.from("palmas").remove([rutaFoto, rutaImagen]);
    return { error: t.errores.subir };
  }

  let id: string;
  try {
    id = await crearLectura({
      tipo: "ritual_foto",
      titulo: `${TEXTOS_RITUAL[ritual].es.imagen.titulo}${nombre ? ` · ${nombre}` : ""}`,
      entrada: { ritual, foto: rutaFoto, nombre, foco: FOCOS[ritual][foco], frase },
      resultado: { imagen: rutaImagen, cita: citaIso, fecha },
    });
  } catch (e) {
    await admin.storage.from("palmas").remove([rutaFoto, rutaImagen]);
    return manejarError(e);
  }
  redirect(`/lecturas/${id}`);
}
