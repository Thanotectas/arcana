import Link from "next/link";
import { getPerfil, type Lectura } from "@/lib/dal";
import { faseLunar } from "@/lib/luna";
import { cuando, enlacesCalendario, figuraDe, filaSegunda, segundaCorreoEncendido, segundaEncendida, zonaActual } from "@/lib/suerte/segunda-servidor";
import { TEXTOS } from "@/lib/suerte/segunda-textos";
import { EscenaSegunda } from "./EscenaSegunda";
import { InvitacionSegunda } from "./InvitacionSegunda";

/** Dentro de la lectura del vaso: la cita para la segunda parte o, desde su día, la puerta para entrar. */
export async function BloqueSegunda({ lectura }: { lectura: Lectura }) {
  const figura = figuraDe(lectura);
  if (!figura) return null;
  const [perfil, encendida, zona] = await Promise.all([getPerfil(), segundaEncendida(), zonaActual()]);
  if (!encendida && !perfil?.ilimitado) return null;
  const [fila, correo] = await Promise.all([filaSegunda(lectura.id), segundaCorreoEncendido()]);
  const c = cuando(lectura.creado_en, zona);
  const luna = faseLunar().fraccion;
  const calendarios = enlacesCalendario(lectura.id, c.dia);
  return (
    <div lang="es" dir="ltr" className="space-y-3">
      {!encendida && <p className="rounded-xl border border-violeta/40 bg-violeta/10 px-4 py-3 text-sm text-violeta-suave">Borrador: este bloque solo lo ve tu cuenta. <Link href={`/suerte/segunda/${lectura.id}?ver=abierta`} prefetch={false} className="underline">Ver cómo se abre el {c.texto}</Link></p>}
      {c.abierta ? (
        <section id="segunda" className="tarjeta overflow-hidden border-violeta/40">
          <EscenaSegunda familia={figura.familia} fase={fila?.respuesta ? "abierta" : "espera"} luna={luna} corta />
          <div className="space-y-4 p-6 sm:p-8">
            <h2 className="sg-titulo">Ya se ve lo que acompaña a {TEXTOS[figura.familia].figura}</h2>
            <Link href={`/suerte/segunda/${lectura.id}`} prefetch={false} className="boton boton-primario w-full">{fila?.respuesta ? "Volver a leer mi segunda parte" : "Leer mi segunda parte gratis"}</Link>
          </div>
        </section>
      ) : (
        <InvitacionSegunda id={lectura.id} familia={figura.familia} dia={c.texto} mediaLuna={c.mediaLuna} luna={luna} temaInicial={fila?.tema ?? null} correo={Boolean(perfil?.recibe_correos) && correo} calendario={calendarios.google} otroCalendario={calendarios.otro} />
      )}
    </div>
  );
}
