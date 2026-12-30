import { leerPar } from "@/lib/mitades/almacen";

/** ¿Ya entró la otra persona? Lo pregunta la página de quien espera, sin recargar. */
export async function GET(_r: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const par = await leerPar((await params).codigo).catch(() => null);
  return Response.json({ completo: Boolean(par?.b) }, { headers: { "Cache-Control": "no-store" } });
}
