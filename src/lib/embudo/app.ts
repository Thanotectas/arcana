import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { fechaBogota } from "@/lib/redes/carta-dia";

/** «ir_play»: alguien salió hacia la ficha de Google Play. «resena»: tocó la invitación a dejar su reseña. */
export type EventoApp = "instalada" | "abierta" | "ir_play" | "resena";

export function sistemaDe(agente: string) {
  return /iPhone|iPad|iPod/i.test(agente) ? "iphone" : /Android/i.test(agente) ? "android" : "computador";
}

/** Anota un evento de la app (tabla app_eventos, migraciones 0055 y 0116). Sin datos personales y sin fallar nunca. */
export async function anotarEventoApp(e: { evento: EventoApp; sistema: string; plataforma: "pwa" | "android" | "web"; pais: string | null; canal?: string | null }) {
  const { canal, pais, ...resto } = e;
  try {
    const { error } = await getSupabaseAdmin()
      .from("app_eventos")
      .insert({ ...resto, fecha: fechaBogota(), pais: pais && /^[A-Z]{2}$/.test(pais) ? pais : null, ...(canal ? { canal } : {}) });
    if (error) throw new Error(error.message);
  } catch (err) {
    // Sin las migraciones no se cuenta, nada más.
    console.error("[app evento]", err instanceof Error ? err.message : err);
  }
}
