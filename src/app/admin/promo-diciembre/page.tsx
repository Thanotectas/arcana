import type { Metadata } from "next";
import { requerirAdmin } from "@/lib/admin";
import { urlBaja } from "@/lib/correo";
import { enviadosHoy } from "@/lib/correos/regalo";
import { correoPromoDiciembre, destinosPromoDiciembre, promoDiciembreVencida, CUPO_DIARIO_DICIEMBRE } from "@/lib/correos/promo-diciembre";
import { PROMO_DICIEMBRE } from "@/lib/promo-diciembre";
import { BotonEnviar } from "@/components/BotonEnviar";
import { accionEnviarDiciembre, accionPruebaDiciembre } from "./acciones";

export const metadata: Metadata = { title: "Promoción de diciembre", robots: { index: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Solo administración: correo de la promoción de diciembre (−20 % para cuentas creadas antes del 1 de diciembre). */
export default async function PaginaPromoDiciembre({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const usuario = await requerirAdmin();
  const [q, destinos, hoy] = await Promise.all([searchParams, destinosPromoDiciembre().catch(() => null), enviadosHoy()]);
  const vista = correoPromoDiciembre({ nombre: "Mariana", idioma: "es", urlBaja: urlBaja(usuario.id) });
  const vencida = promoDiciembreVencida();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Promoción de diciembre</h1>
      </div>
      <p className="text-texto-suave">
        −{PROMO_DICIEMBRE.pct} % en todos los paquetes (créditos, prueba y Círculo) hasta el 31 de diciembre a medianoche (hora de Colombia), solo para las
        cuentas creadas antes del 1 de diciembre. El precio rebajado aparece solo en /créditos al entrar con esas cuentas; no hace falta código. Lo reciben
        quienes aceptan correos, en su idioma, una sola vez; primero los más activos. Si no alcanza el cupo de hoy, vuelve mañana y pulsa otra vez: solo
        se envía a quien falta.
      </p>

      {q.prueba && <p className="tarjeta p-4" role="status">Prueba enviada a tu correo.</p>}
      {q.enviados !== undefined && (
        <p className="tarjeta p-4" role="status">
          Enviados: {q.enviados}. Fallidos: {q.fallidos ?? 0}.{q.sin_cupo ? " Se llegó al cupo de correos de hoy: mañana se puede enviar al resto." : ""}
        </p>
      )}
      {q.error && <p className="text-peligro">{q.error === "sin_resend" ? "Falta RESEND_API_KEY en Vercel." : q.error === "vencida" ? "La promoción ya venció." : `Error: ${q.error}`}</p>}

      <div className="tarjeta grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="text-sm text-texto-suave">Por recibirlo</p>
          <p className="font-display text-4xl text-oro-suave">{destinos ? destinos.length : "—"}</p>
        </div>
        <div>
          <p className="text-sm text-texto-suave">Correos enviados hoy</p>
          <p className="font-display text-4xl text-oro-suave">{hoy}</p>
        </div>
        <div>
          <p className="text-sm text-texto-suave">Cupo libre hoy</p>
          <p className="font-display text-4xl text-oro-suave">{Math.max(0, CUPO_DIARIO_DICIEMBRE - hoy)}</p>
        </div>
      </div>

      <div className="tarjeta space-y-4 p-5">
        <h2 className="font-display text-2xl font-semibold">1 · Prueba (opcional)</h2>
        <form action={accionPruebaDiciembre}>
          <BotonEnviar className="boton boton-secundario" cargando="Enviando…">Enviarme la prueba</BotonEnviar>
        </form>
      </div>

      <div className="tarjeta space-y-4 p-5">
        <h2 className="font-display text-2xl font-semibold">2 · Enviar a las cuentas antiguas</h2>
        <p className="text-sm text-texto-suave">Tarda alrededor de un minuto. No cierres la página hasta que aparezca el resultado.</p>
        <form action={accionEnviarDiciembre}>
          {vencida ? <p className="text-peligro">La promoción ya venció.</p> : <BotonEnviar className="boton boton-primario" cargando="Enviando… (1 minuto)">Enviar el correo</BotonEnviar>}
        </form>
      </div>

      <div className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Así se ve</h2>
        <p className="text-sm text-texto-suave">Asunto: «{vista.asunto}»</p>
        <iframe title="Vista del correo" srcDoc={vista.html} className="h-[900px] w-full rounded-xl border border-borde bg-[#0b0716]" />
      </div>
    </div>
  );
}
