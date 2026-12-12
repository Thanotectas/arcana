import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { datoDeUsuario } from "@/lib/seguridad";

/**
 * Memoria relacional de Sibila: lo que la persona contó en sus consultas anteriores (chat o llamada), para que la
 * recuerde y le pregunte cómo le fue. Solo las últimas tres consultas y los últimos mensajes de cada una.
 */
export async function memoriaConsultas(supabase: SupabaseClient<Database>, usuarioId: string, excluir?: string) {
  let consulta = supabase.from("consultas").select("id, creado_en").eq("usuario_id", usuarioId).order("creado_en", { ascending: false }).limit(4);
  if (excluir) consulta = consulta.neq("id", excluir);
  const { data: anteriores } = await consulta;
  const lista = (anteriores ?? []).slice(0, 3);
  if (!lista.length) return "";
  const { data: mensajes } = await supabase
    .from("consultas_mensajes")
    .select("consulta_id, rol, texto, creado_en")
    .in("consulta_id", lista.map((c) => c.id))
    .order("creado_en", { ascending: true })
    .limit(300);
  const bloques = lista
    .map((c) => {
      const propios = (mensajes ?? []).filter((m) => m.consulta_id === c.id && m.texto.length > 2).slice(-8);
      if (!propios.length) return "";
      const fecha = c.creado_en.slice(0, 10);
      const lineas = propios.map((m) => (m.rol === "persona" ? `Persona: ${datoDeUsuario(m.texto, 300)}` : `Sibila: ${m.texto.replace(/«[A-Z]+:[^»]*»/g, "").replace(/\s+/g, " ").slice(0, 300)}`));
      return `Consulta del ${fecha}:\n${lineas.join("\n")}`;
    })
    .filter(Boolean);
  return bloques.join("\n\n").slice(0, 4000);
}
