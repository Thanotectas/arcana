"use client";

import { enlacePlayWeb, type BotonPlay } from "@/lib/marca/play";

/** Cuenta, sin datos personales, que alguien tocó un botón que lleva a Google Play (/admin/app). */
export function contarPlay(evento: "ir_play" | "resena", canal: string) {
  const cuerpo = JSON.stringify({ evento, canal });
  const ok = navigator.sendBeacon?.("/api/app/evento", new Blob([cuerpo], { type: "application/json" }));
  if (!ok) void fetch("/api/app/evento", { method: "POST", body: cuerpo, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

/** Enlace a la ficha de Google Play que deja anotado desde qué botón salió. */
export function EnlacePlay({ boton, nuevaPestana, className, children }: { boton: BotonPlay; nuevaPestana?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={enlacePlayWeb(boton)}
      onClick={() => contarPlay("ir_play", `web:${boton}`)}
      target={nuevaPestana ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
