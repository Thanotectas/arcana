import { NextResponse, type NextRequest } from "next/server";
import { requerirAdmin } from "@/lib/admin";
import { sitio } from "@/lib/correo";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { conectarPinterest, esIdiomaPinterest } from "@/lib/redes/pinterest";

export const maxDuration = 60;

/** Vuelta de Pinterest tras autorizar: canjea el código, guarda la cuenta del idioma y crea sus tableros. */
export async function GET(request: NextRequest) {
  await requerirAdmin();
  const q = request.nextUrl.searchParams;
  const volver = (params: Record<string, string>) => {
    const res = NextResponse.redirect(`${sitio()}/admin/redes?${new URLSearchParams(params)}#pinterest`);
    res.cookies.delete({ name: "pinterest_estado", path: "/api/pinterest" });
    return res;
  };
  if (q.get("error")) return volver({ pinterest: "error", motivo: (q.get("error_description") || q.get("error") || "").slice(0, 200) });
  const codigo = q.get("code");
  const estado = q.get("state");
  const idioma = estado?.split(".")[1];
  if (!codigo || !estado || estado !== request.cookies.get("pinterest_estado")?.value || !esIdiomaPinterest(idioma)) {
    return volver({ pinterest: "error", motivo: "La autorización expiró o no coincide; vuelve a intentarlo." });
  }
  try {
    const r = await conectarPinterest(getSupabaseAdmin(), idioma, codigo);
    return volver({ pinterest: "conectada", motivo: `${idioma}: @${r.usuario ?? "?"} · ${r.tableros} tableros` });
  } catch (e) {
    console.error("[pinterest callback]", e instanceof Error ? e.message : e);
    return volver({ pinterest: "error", motivo: (e instanceof Error ? e.message : "No se pudo conectar.").slice(0, 200) });
  }
}
