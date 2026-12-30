import { after } from "next/server";
import { getUsuarioOpcional } from "@/lib/dal";
import { generarTexto } from "@/lib/ia";
import { guardarMensaje, leerPar, reservarMensaje } from "@/lib/mitades/almacen";
import { ladoPropio, leerIdentidad } from "@/lib/mitades/identidad";
import { enPrueba, mitadesEncendidas } from "@/lib/mitades/interruptor";
import { promptMitades } from "@/lib/mitades/prompt";

export const maxDuration = 120;

/**
 * El mensaje de Sibila para los dos. Se escribe una sola vez por par, con cuenta (y un tope por cuenta), y queda guardado
 * para las dos personas. En la vista previa no pide cuenta.
 */
export async function POST(_r: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const no = (error: string, status: number) => Response.json({ error }, { status });
  const [par, usuario, identidad] = await Promise.all([leerPar(codigo), getUsuarioOpcional(), leerIdentidad()]);
  if (!par?.b || !(await mitadesEncendidas(par.idioma))) return no("no_encontrado", 404);
  if (!usuario && !enPrueba()) return no("cuenta", 401);
  if (!ladoPropio(par, identidad.persona, usuario?.id ?? null) && !identidad.vistas[codigo]) return no("no_encontrado", 404);
  const texto = (cuerpo: BodyInit) => new Response(cuerpo, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  if (par.mensaje) return texto(par.mensaje);
  const reserva = await reservarMensaje(codigo, usuario?.id ?? "");
  if (reserva !== "listo") return no(reserva, reserva === "tope" ? 403 : 409);

  const cod = new TextEncoder();
  let control!: ReadableStreamDefaultController<Uint8Array>;
  let abierto = true;
  const flujo = new ReadableStream<Uint8Array>({ start: (c) => void (control = c), cancel: () => void (abierto = false) });
  const trabajo = (async () => {
    try {
      const { usuario: pedido, sistemaExtra, opciones } = promptMitades(par);
      const completo = await generarTexto(pedido, sistemaExtra ?? "", opciones, (t) => {
        if (abierto) control.enqueue(cod.encode(t));
      });
      await guardarMensaje(codigo, completo);
      if (abierto) control.close();
    } catch (e) {
      console.error("[mitades] mensaje", codigo, e instanceof Error ? e.message : e);
      await guardarMensaje(codigo, null);
      if (abierto) control.error(e);
    }
  })();
  // Se termina y se guarda aunque la persona cierre la página.
  after(() => trabajo);
  return texto(flujo);
}
