import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { aplicarInvitacionPendiente } from "@/lib/invitaciones";
import { registrarOrigenPendiente } from "@/lib/origen";
import { rutaInterna } from "@/lib/seguridad";

/** Intercambia el código de confirmación/recuperación por una sesión. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const destino = rutaInterna(searchParams.get("siguiente"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await aplicarInvitacionPendiente();
      // Cuenta nueva (correo confirmado o Google): queda por dónde llegó.
      if (data.user) await registrarOrigenPendiente(data.user.id);
      const nueva = Boolean(data.user?.created_at && Date.now() - Date.parse(data.user.created_at) < 30 * 60_000);
      // Cuenta recién creada sin destino propio: directo a su primera carta del día (un toque). Esa página manda el
      // evento de registro del píxel (si la persona lo aceptó).
      const url = new URL(nueva && new URL(destino, origin).pathname === "/inicio" ? "/tarot?tirada=tarot_carta&nueva=1" : destino, origin);
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.redirect(`${origin}/entrar?error=enlace`);
}
