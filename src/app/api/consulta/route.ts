import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getIdioma } from "@/lib/i18n/servidor";
import { barajarConsulta, cartaParaMostrar, sesionValida, type CartaConsulta } from "@/lib/consulta";

/**
 * Abre una consulta con Sibila (o devuelve la que sigue abierta). La base
 * decide si es gratis (la primera de cada persona) o cobra el bloque.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });

  const idioma = await getIdioma();
  let minutos: unknown = 15;
  try {
    minutos = ((await request.json()) as { minutos?: unknown }).minutos;
  } catch {
    /* sin cuerpo: sesión corta */
  }
  const { data, error } = await supabase.rpc("iniciar_consulta", { p_idioma: idioma, p_minutos: sesionValida(minutos).minutos });
  if (error) {
    console.error("[consulta] no se pudo abrir", error.message);
    return Response.json({ error: "guardar" }, { status: 500 });
  }
  const fila = data?.[0];
  if (!fila) return Response.json({ error: "sin_creditos" }, { status: 402 });

  // Las cartas se barajan una sola vez, al abrirla.
  const admin = getSupabaseAdmin();
  const { data: actual } = await admin.from("consultas").select("cartas").eq("id", fila.id).maybeSingle();
  let cartas = (Array.isArray(actual?.cartas) ? actual.cartas : []) as unknown as CartaConsulta[];
  if (cartas.length === 0) {
    cartas = barajarConsulta();
    await admin.from("consultas").update({ cartas: cartas as unknown as never }).eq("id", fila.id);
  }
  return Response.json({
    id: fila.id,
    venceEn: fila.vence_en,
    costo: fila.costo,
    gratis: fila.gratis,
    cartas: cartas.map((c) => cartaParaMostrar(c, idioma)),
  });
}
