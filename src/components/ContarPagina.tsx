"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Cuenta cada página que se abre para el tablero en vivo (/tablero). Manda solo la ruta: sin cookies, sin
 * identificador y sin parámetros; el servidor suma uno al total de esa página.
 */
export function ContarPagina() {
  const ruta = usePathname();
  useEffect(() => {
    if (!ruta) return;
    const cuerpo = JSON.stringify({ ruta });
    const enviado = navigator.sendBeacon?.("/api/vista", new Blob([cuerpo], { type: "application/json" }));
    if (!enviado) void fetch("/api/vista", { method: "POST", body: cuerpo, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
  }, [ruta]);
  return null;
}
