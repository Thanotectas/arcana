import { registrarEventoCompra } from "@/lib/eventos-compra";
import { ofertaRapida } from "@/lib/pagos/rapida";

/** Eventos del embudo que ocurren en el navegador (la invitación al quedarse sin créditos se ve en el cliente). */
export async function POST(request: Request) {
  const cuerpo = (await request.json().catch(() => ({}))) as { evento?: string; via?: string };
  if (cuerpo.evento !== "vio_invitacion") return Response.json({ ok: false }, { status: 400 });
  await registrarEventoCompra("vio_invitacion", { via: typeof cuerpo.via === "string" ? cuerpo.via.slice(0, 40) : undefined });
  // La invitación muestra con esto el precio y, donde sirve, la compra por Google Play. Sin ello se ve como siempre.
  const oferta = await ofertaRapida().catch((e: unknown) => {
    console.error("[oferta rapida]", e instanceof Error ? e.message : e);
    return null;
  });
  return Response.json({ ok: true, oferta });
}
