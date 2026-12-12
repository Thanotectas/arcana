import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getIdioma } from "@/lib/i18n/servidor";
import { barajarConsulta, cartaParaMostrar, type CartaConsulta } from "@/lib/consulta";
import { tarifaValida } from "@/lib/consulta-tarifas";
import { mercadoYFactor } from "@/lib/consulta-mercado";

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
  let usarGuardados = false;
  try {
    const cuerpo = (await request.json()) as { minutos?: unknown; guardados?: unknown };
    minutos = cuerpo.minutos;
    usarGuardados = cuerpo.guardados === true;
  } catch {
    /* sin cuerpo: sesión corta */
  }
  const { mercado, factor } = await mercadoYFactor();
  const admin = getSupabaseAdmin();
  // Con «guardados» abre la consulta con los minutos que la persona guardó (sin cobrar).
  const { data, error } = usarGuardados
    ? await admin.rpc("retomar_consulta", { p_usuario: user.id, p_idioma: idioma, p_modo: "chat" })
    : await admin.rpc("iniciar_consulta", {
        p_usuario: user.id,
        p_idioma: idioma,
        p_minutos: tarifaValida(mercado, "chat", minutos).minutos,
        p_modo: "chat",
        p_mercado: mercado,
        p_factor: factor,
      });
  if (error) {
    console.error("[consulta] no se pudo abrir", error.message);
    return Response.json({ error: "guardar" }, { status: 500 });
  }
  const fila = data?.[0];
  if (!fila) return Response.json({ error: "sin_creditos" }, { status: 402 });

  // Las cartas se barajan una sola vez, al abrirla.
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
