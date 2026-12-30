"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { IdiomaBoda } from "@/lib/boda/textos";
import { anotarPaso } from "./paso";

/** Enlace hacia la lectura de pago que se cuenta al tocarlo. */
export function EnlacePaso({ href, pagina, idioma, className, children }: { href: string; pagina: "gunas" | "boda"; idioma: IdiomaBoda; className: string; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={() => anotarPaso("siguiente", pagina, idioma)} className={className}>
      {children}
    </Link>
  );
}

export function ContarVisita({ pagina, idioma }: { pagina: "gunas" | "boda"; idioma: IdiomaBoda }) {
  useEffect(() => anotarPaso("visita", pagina, idioma), [pagina, idioma]);
  return null;
}
