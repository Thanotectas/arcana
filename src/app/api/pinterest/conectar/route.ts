import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requerirAdmin } from "@/lib/admin";
import { sitio } from "@/lib/correo";
import { esIdiomaPinterest, pinterestConfigurado, urlAutorizacionPinterest } from "@/lib/redes/pinterest";

/** Lleva a autorizar la app en Pinterest con la cuenta de ese idioma (botones «Conectar» de /admin/redes). */
export async function GET(request: NextRequest) {
  await requerirAdmin();
  const idioma = request.nextUrl.searchParams.get("idioma");
  if (!esIdiomaPinterest(idioma)) return NextResponse.redirect(`${sitio()}/admin/redes?pinterest=error&motivo=idioma#pinterest`);
  if (!pinterestConfigurado()) return NextResponse.redirect(`${sitio()}/admin/redes?pinterest=sin_configurar#pinterest`);
  const estado = `${randomUUID()}.${idioma}`;
  const res = NextResponse.redirect(urlAutorizacionPinterest(estado));
  res.cookies.set("pinterest_estado", estado, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/pinterest", maxAge: 600 });
  return res;
}
