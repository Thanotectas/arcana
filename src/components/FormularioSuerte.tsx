"use client";

import { useActionState } from "react";
import { accionFotoSuerte } from "@/lib/suerte/acciones";
import type { EstadoAccion } from "@/lib/lecturas/crear";
import { Aviso } from "./Aviso";
import { BotonEnviar } from "./BotonEnviar";
import { CapturaPalma } from "./CapturaPalma";

const ERRORES: Record<string, string> = {
  FOTO_FALTA: "Falta la foto de tu vaso.",
  FOTO_FORMATO: "Esa foto no se pudo leer. Prueba con una en JPG o PNG.",
  FOTO_TAMANO: "La foto pesa demasiado. Tómala de nuevo desde aquí.",
  FOTO_SUBIR: "La foto no alcanzó a subir. Inténtalo otra vez.",
  SUERTE_ANTES: "Tu vaso se lee desde el 1 de enero. Te esperamos ese día.",
  SUERTE_CERRADA: "Esta lectura ya cerró por este año.",
  SUERTE_TOPE: "Ya tienes varios vasos esperando su lectura completa. Ábrelos desde «Mis lecturas».",
};

/** La foto del vaso y lo que la persona quiere saber de su año. No cobra: crea la primera parte. */
export function FormularioSuerte({ precio }: { precio: string }) {
  const [estado, enviar] = useActionState<EstadoAccion, FormData>(accionFotoSuerte, {});
  return (
    <form action={enviar} className="space-y-6">
      {estado.error && <Aviso>{ERRORES[estado.error] ?? "Algo falló al guardar tu vaso. Inténtalo otra vez."}</Aviso>}
      <CapturaPalma variante="huevo" textosCaptura={{ alinea: "Pon el vaso dentro del marco", guia: "De lado, a la altura del agua, con la luz detrás o al lado. Sin flash.", alt: "Tu vaso de Año Nuevo" }} />
      <div>
        <label className="etiqueta" htmlFor="pregunta">¿Qué quieres saber de tu 2027? (opcional)</label>
        <textarea id="pregunta" name="pregunta" rows={2} maxLength={300} className="campo" placeholder="Por ejemplo: si me conviene cambiar de trabajo" />
      </div>
      <div className="space-y-2">
        <BotonEnviar className="boton boton-primario w-full" cargando="Subiendo tu vaso…">Ver qué se formó en mi vaso</BotonEnviar>
        <p className="text-center text-sm text-texto-suave">Ver la primera parte es gratis. La lectura completa cuesta {precio}.</p>
      </div>
    </form>
  );
}
