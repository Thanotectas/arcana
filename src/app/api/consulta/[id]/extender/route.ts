import { createClient } from "@/lib/supabase/server";
import { sesionValida } from "@/lib/consulta";

/** Suma una sesión de 15 o 30 minutos a la consulta (cobra créditos en la base). */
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
  const { data, error } = await supabase.rpc("extender_consulta", { p_consulta: id, p_minutos: sesionValida(minutos).minutos });
  if (error) return Response.json({ error: "guardar" }, { status: 500 });
  if (!data) return Response.json({ error: "sin_creditos" }, { status: 402 });
  return Response.json({ venceEn: data });
}
