import { createClient } from "@/lib/supabase/server";

/** Suma un bloque de minutos a la consulta (cobra créditos en la base). */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  const { data, error } = await supabase.rpc("extender_consulta", { p_consulta: id });
  if (error) return Response.json({ error: "guardar" }, { status: 500 });
  if (!data) return Response.json({ error: "sin_creditos" }, { status: 402 });
  return Response.json({ venceEn: data });
}
