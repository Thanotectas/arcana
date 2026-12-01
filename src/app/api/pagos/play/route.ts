import { createClient } from "@/lib/supabase/server";
import { acreditarCompraPlay, playConfigurado } from "@/lib/pagos/play";

/** La app de Google Play manda aquí cada compra (sku + token) para verificarla y acreditarla. */
export async function POST(request: Request) {
  if (!playConfigurado()) return Response.json({ ok: false, motivo: "sin_configurar" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ ok: false, motivo: "no_autenticado" }, { status: 401 });
  const cuerpo = (await request.json().catch(() => ({}))) as { sku?: unknown; token?: unknown };
  const r = await acreditarCompraPlay(user.id, String(cuerpo.sku ?? ""), String(cuerpo.token ?? "")).catch((e: unknown) => {
    console.error("[play]", e instanceof Error ? e.message : e);
    return { ok: false as const, motivo: "verificacion" as const };
  });
  return Response.json(r, { status: r.ok ? 200 : r.motivo === "pendiente" ? 202 : 400 });
}
