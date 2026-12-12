import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { tarifaValida } from "@/lib/consulta-tarifas";
import { mercadoYFactor } from "@/lib/consulta-mercado";

/** Suma una sesión a la consulta, con el precio del mercado de la persona (cobra créditos en la base). */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  let minutos: unknown = 15;
  try {
    minutos = ((await request.json()) as { minutos?: unknown }).minutos;
  } catch {
    /* sin cuerpo: sesión corta */
  }
  const { data: consulta } = await supabase.from("consultas").select("modo, preguntas_max").eq("id", id).maybeSingle();
  if (!consulta) return Response.json({ error: "no_encontrada" }, { status: 404 });
  if (consulta.preguntas_max !== null) return Response.json({ error: "pregunta_suelta" }, { status: 409 });
  // La videollamada todavía no se vende: no se extiende desde aquí.
  if (consulta.modo === "video") return Response.json({ error: "no_disponible" }, { status: 409 });
  const { mercado, factor } = await mercadoYFactor();
  const tarifa = tarifaValida(mercado, consulta.modo, minutos);
  if (tarifa.preguntas) return Response.json({ error: "pregunta_suelta" }, { status: 409 });
  const { data, error } = await getSupabaseAdmin().rpc("extender_consulta", { p_usuario: user.id, p_consulta: id, p_minutos: tarifa.minutos, p_mercado: mercado, p_factor: factor });
  if (error) return Response.json({ error: "guardar" }, { status: 500 });
  if (!data) return Response.json({ error: "sin_creditos" }, { status: 402 });
  return Response.json({ venceEn: data });
}
