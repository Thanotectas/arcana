import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InvitacionSegunda } from "@/components/InvitacionSegunda";
import { SegundaSuerte } from "@/components/SegundaSuerte";
import { getLectura, getPerfil, requerirUsuario } from "@/lib/dal";
import { faseLunar } from "@/lib/luna";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { suerteCompleta } from "@/lib/suerte/oferta";
import { anotarVuelta, cuando, enlacesCalendario, figuraDe, filaSegunda, segundaCorreoEncendido, segundaEncendida, zonaActual } from "@/lib/suerte/segunda-servidor";
import { TEXTOS } from "@/lib/suerte/segunda-textos";
import { momentoActual, precioSuerte, suerteEncendida } from "@/lib/suerte/servidor";

export const metadata: Metadata = { title: "La segunda parte de tu vaso", robots: { index: false, follow: false } };

/** La segunda parte de un vaso. Antes de su día, la cita; desde ese día, la figura que lo acompaña. Nunca se cierra. */
export default async function PaginaSegunda({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ de?: string; ver?: string }> }) {
  await requerirUsuario();
  const [{ id }, { de, ver }] = await Promise.all([params, searchParams]);
  const [l, perfil, encendida, zona] = await Promise.all([getLectura(id), getPerfil(), segundaEncendida(), zonaActual()]);
  const figura = l && figuraDe(l);
  if (!l || !figura) notFound();
  const ilimitado = Boolean(perfil?.ilimitado);
  if (!encendida && !ilimitado) redirect(`/lecturas/${id}`);

  const c = cuando(l.creado_en, zona);
  const fila = await filaSegunda(id);
  // Las cuentas ilimitadas la ven abierta con ?ver=abierta, para revisarla antes del día. No cuentan como vuelta.
  const abierta = c.abierta || (ilimitado && ver === "abierta");
  if (abierta && !ilimitado) await anotarVuelta(l, fila, de === "correo" || de === "calendario" ? de : "pagina");
  const luna = faseLunar(abierta && !c.abierta ? new Date(`${c.dia}T20:30:00Z`) : new Date()).fraccion;
  const calendarios = enlacesCalendario(id, c.dia);
  const ruta = String(l.entrada.foto ?? "");
  const urlFoto = ruta ? ((await getSupabaseAdmin().storage.from("palmas").createSignedUrl(ruta, 3600)).data?.signedUrl ?? null) : null;
  // Lo de pago va al final y solo si todavía se puede comprar.
  const momento = await momentoActual();
  const precio = abierta && !suerteCompleta(l) && (await suerteEncendida()) && momento !== "cerrada" ? await precioSuerte(momento) : null;

  return (
    <article lang="es" dir="ltr" className="mx-auto max-w-4xl space-y-6 [font-variant-numeric:lining-nums]">
      {!encendida && <p className="rounded-xl border border-violeta/40 bg-violeta/10 px-4 py-3 text-sm text-violeta-suave">Borrador: solo lo ve tu cuenta. {abierta ? "" : <Link href={`?ver=abierta`} className="underline">Ver cómo se abre ese día</Link>}</p>}
      <header>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Segunda parte</p>
        <h1 className="font-display text-4xl font-semibold">{abierta ? `Lo que acompaña a ${TEXTOS[figura.familia].figura}` : "Tu vaso todavía tiene algo que contarte"}</h1>
      </header>
      {abierta ? (
        <SegundaSuerte id={id} familia={figura.familia} nombre={figura.nombre} tema={fila?.tema ?? null} respuestaInicial={fila?.respuesta ?? null} luna={luna} mediaLuna={c.mediaLuna} urlFoto={urlFoto}>
          <div className="space-y-4 text-sm text-texto-suave">
            <p>Tu segunda parte termina aquí y queda guardada. Puedes volver a leerla cuando quieras.</p>
            {precio && <p>Si también quieres leer las demás figuras de tu vaso y tu año por meses, la lectura completa cuesta {precio.texto}. <Link href={`/lecturas/${id}#completa`} className="text-oro-suave underline">Ver qué trae</Link></p>}
            <p>Mirar lo que acompaña a cada figura es la forma en que lee Arcana. Es un juego para pensar el año con ilusión, no una certeza.</p>
          </div>
        </SegundaSuerte>
      ) : (
        <InvitacionSegunda id={id} familia={figura.familia} dia={c.texto} mediaLuna={c.mediaLuna} luna={luna} temaInicial={fila?.tema ?? null} correo={Boolean(perfil?.recibe_correos) && (await segundaCorreoEncendido())} calendario={calendarios.google} otroCalendario={calendarios.otro} />
      )}
      <Link href={`/lecturas/${id}`} className="boton boton-secundario">Volver a mi primera lectura</Link>
    </article>
  );
}
