import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requerirAdmin } from "@/lib/admin";
import { sitio } from "@/lib/correo";
import { idCuentaTiktok, tiktokConfigurado, urlAutorizacionTiktok } from "@/lib/redes/tiktok";

/**
 * Lleva a la administración a autorizar la app en TikTok (botones «Conectar» de /admin/redes). ?cuenta=2 conecta la
 * cuenta en árabe; sin él, la de español. TikTok autoriza la cuenta con la que esté iniciada la sesión en el navegador.
 */
export async function GET(request: Request) {
  await requerirAdmin();
  if (!tiktokConfigurado()) return NextResponse.redirect(`${sitio()}/admin/redes?tiktok=sin_configurar#tiktok`);
  const cuenta = idCuentaTiktok(new URL(request.url).searchParams.get("cuenta"));
  const estado = `${randomUUID()}.${cuenta}`;
  const res = NextResponse.redirect(urlAutorizacionTiktok(estado));
  res.cookies.set("tiktok_estado", estado, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/tiktok", maxAge: 600 });
  return res;
}
