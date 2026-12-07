"use client";

import { useTransition } from "react";
import { accionCambiarEstado } from "./acciones";

export function BotonesFila({ id, estado }: { id: number; estado: string }) {
  const [pendiente, iniciar] = useTransition();
  return (
    <span className="inline-flex gap-2">
      {estado === "error" && (
        <button type="button" disabled={pendiente} onClick={() => iniciar(() => accionCambiarEstado(id, "lista"))} className="text-xs text-oro-suave underline">
          Reintentar
        </button>
      )}
      {["esperando_video", "lista", "error"].includes(estado) && (
        <button type="button" disabled={pendiente} onClick={() => iniciar(() => accionCambiarEstado(id, "descartada"))} className="text-xs text-texto-suave underline">
          Descartar
        </button>
      )}
    </span>
  );
}
