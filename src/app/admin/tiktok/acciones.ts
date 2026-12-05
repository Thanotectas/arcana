"use server";

import { requerirAdmin } from "@/lib/admin";
import { respuestaCalculada } from "@/lib/redes/respuesta-calculada";
import { acortarParaTiktok } from "./videos";

export interface FilaTiktok {
  comentario: string;
  respuesta: string | null;
}

/** Una respuesta por comentario (uno por línea), con la cuenta hecha y al largo que TikTok acepta. */
export async function accionRespuestasTiktok(entrada: { publicacion: string; comentarios: string }): Promise<FilaTiktok[]> {
  await requerirAdmin();
  const lineas = entrada.comentarios
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 200);
  return lineas.map((comentario) => {
    const r = respuestaCalculada(comentario, entrada.publicacion, "instagram");
    return { comentario, respuesta: r ? acortarParaTiktok(r) : null };
  });
}
