"use server";

import { getLectura } from "@/lib/dal";
import { usuarioActual } from "@/lib/lecturas/crear";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { esRespuesta, esTema } from "./segunda";
import { cuando, figuraDe, zonaActual } from "./segunda-servidor";

/** La lectura, solo si es de la persona y su vaso se pudo leer. */
async function miLectura(id: string) {
  const { user } = await usuarioActual();
  const l = await getLectura(String(id));
  return l?.usuario_id === user.id && figuraDe(l) ? l : null;
}

/** Guarda el tema que la persona quiere mirar ese día. Puede cambiarlo cuantas veces quiera antes de abrirla. */
export async function accionGuardarTema(id: string, tema: string) {
  const l = await miLectura(id);
  if (!l || !esTema(tema)) return;
  const { error } = await getSupabaseAdmin().from("suerte_segunda").upsert({ lectura_id: l.id, usuario_id: l.usuario_id, tema }, { onConflict: "lectura_id" });
  if (error) console.error("[segunda] tema", error.message);
}

/** Guarda lo que contestó a «¿algo se movió?», para que al volver encuentre su lectura como la dejó. */
export async function accionResponderSegunda(id: string, respuesta: string) {
  const l = await miLectura(id);
  if (!l || !esRespuesta(respuesta) || !cuando(l.creado_en, await zonaActual()).abierta) return;
  const { error } = await getSupabaseAdmin().from("suerte_segunda").upsert({ lectura_id: l.id, usuario_id: l.usuario_id, respuesta, respondida_en: new Date().toISOString() }, { onConflict: "lectura_id" });
  if (error) console.error("[segunda] respuesta", error.message);
}
