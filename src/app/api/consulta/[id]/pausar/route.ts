import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Termina la consulta ahora y guarda los minutos que le quedaban, para usarlos otro día sin pagar de nuevo
 * (no aplica a los minutos gratis ni a la pregunta suelta). Se llama al colgar la llamada, al tocar «Terminar y
 * guardar» en el chat o al cerrar la página (con sendBeacon, por eso no lee el cuerpo). Devuelve el total guardado.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "no_encontrada" }, { status: 404 });
  const { data, error } = await getSupabaseAdmin().rpc("pausar_consulta", { p_usuario: user.id, p_consulta: id });
  if (error) {
    console.error("[consulta] no se pudo pausar", error.message);
    return Response.json({ error: "guardar" }, { status: 500 });
  }
  return Response.json({ guardados: data ?? 0 });
}
