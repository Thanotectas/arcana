import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Guarda lo que se dijo en una llamada de voz (para la memoria de Sibila en las próximas consultas). Solo en una
 * consulta de voz propia y vacía, una vez; textos recortados.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });

  let mensajes: { rol: "persona" | "sibila"; texto: string }[] = [];
  try {
    const cuerpo = (await request.json()) as { mensajes?: { rol?: unknown; texto?: unknown }[] };
    mensajes = (cuerpo.mensajes ?? [])
      .filter((m) => (m.rol === "persona" || m.rol === "sibila") && typeof m.texto === "string" && m.texto.trim())
      .slice(-120)
      .map((m) => ({ rol: m.rol as "persona" | "sibila", texto: String(m.texto).trim().slice(0, 600) }));
  } catch {
    /* sin cuerpo */
  }
  if (!mensajes.length) return Response.json({ ok: true, guardados: 0 });

  const { data: consulta } = await supabase.from("consultas").select("id, modo").eq("id", id).maybeSingle();
  if (!consulta || consulta.modo !== "voz") return Response.json({ error: "no_encontrada" }, { status: 404 });
  const { count } = await supabase.from("consultas_mensajes").select("id", { count: "exact", head: true }).eq("consulta_id", id);
  const admin = getSupabaseAdmin();
  // Si la llamada se retomó, se agrega lo nuevo (hasta 300 mensajes por consulta).
  if ((count ?? 0) > 300) return Response.json({ ok: true, guardados: 0 });
  const { error } = await admin.from("consultas_mensajes").insert(mensajes.map((m) => ({ consulta_id: id, usuario_id: user.id, rol: m.rol, texto: m.texto })));
  if (error) return Response.json({ error: "guardar" }, { status: 500 });
  return Response.json({ ok: true, guardados: mensajes.length });
}
