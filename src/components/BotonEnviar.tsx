"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function BotonEnviar({
  children,
  cargando = "Un momento…",
  className = "boton boton-primario",
  bloqueado = false,
  esperando,
}: {
  children: React.ReactNode;
  cargando?: string;
  className?: string;
  /** No deja enviar (por ejemplo, mientras la casilla de seguridad no da su token). */
  bloqueado?: boolean;
  /** Texto con giro mientras está bloqueado esperando algo que llega solo. */
  esperando?: string;
}) {
  const { pending } = useFormStatus();
  const texto = pending ? cargando : bloqueado ? esperando : undefined;
  return (
    <button type="submit" disabled={pending || bloqueado} className={className} aria-busy={pending || Boolean(texto)}>
      {texto ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {texto}
        </>
      ) : (
        children
      )}
    </button>
  );
}
