import { createClient } from "@/lib/supabase/server";
import { esTipoGrafico, graficoConsulta } from "@/lib/consulta-astro";

/**
 * Gráfico de la consulta con Sibila (carta astral, revolución solar, cielo de hoy o sinastría) con los datos del
 * perfil de la persona y lo que dijo (`texto`: fechas, hora o ciudad). Lo dibuja el chat donde Sibila pone
 * «GRAFICO:tipo» y la llamada cuando Sibila usa la herramienta mostrar_grafico; `entrada` son los datos reales
 * que Sibila lee.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  let tipo: unknown = null;
  let texto = "";
  try {
    const cuerpo = (await request.json()) as { tipo?: unknown; texto?: unknown };
    tipo = cuerpo.tipo;
    texto = String(cuerpo.texto ?? "").slice(0, 1500);
  } catch {
    /* sin cuerpo */
  }
  if (!esTipoGrafico(tipo)) return Response.json({ error: "tipo" }, { status: 400 });
  const { data: perfil } = await supabase
    .from("perfiles")
    .select("nombre, fecha_nacimiento, hora_nacimiento, lugar_nacimiento, latitud, longitud, zona_horaria")
    .eq("id", user.id)
    .maybeSingle();
  try {
    const r = await graficoConsulta(tipo, perfil ?? null, texto);
    return Response.json(r);
  } catch (e) {
    console.error("[consulta] gráfico", tipo, e instanceof Error ? e.message : e);
    return Response.json({ error: "calcular" }, { status: 500 });
  }
}
