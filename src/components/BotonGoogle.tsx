"use client";

import { useState, useSyncExternalStore } from "react";
import { accionGoogle } from "@/lib/auth/acciones";
import { BotonEnviar } from "./BotonEnviar";
import { useT } from "@/lib/i18n/cliente";
import { plantilla } from "@/lib/i18n/formato";
import { dispositivo, navegadorDeRed } from "@/lib/instalar";

const sinCambios = () => () => {};

/**
 * Dirección que saca la página del navegador de Instagram/Facebook: en Android, un intent que abre Chrome
 * (o el navegador que tenga); en iPhone, x-safari-https:// (iOS 17+). Si no funciona, queda «copiar enlace».
 */
function enlaceNavegadorExterno(): string {
  const { href, host, pathname, search } = window.location;
  if (dispositivo() === "android") return `intent://${host}${pathname}${search}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(href)};end`;
  if (dispositivo() === "iphone") return `x-safari-${href}`;
  return href;
}

/**
 * Google bloquea el inicio de sesión dentro del navegador de Instagram, Facebook o TikTok (disallowed_useragent):
 * ahí, en lugar del botón, se explica cómo abrir la página en el navegador, y el correo sigue disponible debajo.
 */
function AvisoNavegadorDeRed({ red }: { red: string }) {
  const { t } = useT();
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
    } catch {
      window.prompt(t.auth.copiarEnlace, window.location.href);
    }
  }
  return (
    <div className="space-y-3 rounded-xl border border-oro/40 bg-oro/5 p-4 text-sm">
      <p>{plantilla(t.auth.navegadorRed, { red })}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a href={enlaceNavegadorExterno()} className="boton boton-primario flex-1 justify-center">{t.auth.abrirNavegador}</a>
        <button type="button" onClick={copiar} className="boton boton-fantasma flex-1 justify-center">{copiado ? t.auth.enlaceCopiado : t.auth.copiarEnlace}</button>
      </div>
    </div>
  );
}

/** Entrar o crear la cuenta con Google (la cuenta se crea en el primer ingreso). */
export function BotonGoogle({ volver = "/inicio", registro = false }: { volver?: string; registro?: boolean }) {
  const { t } = useT();
  const red = useSyncExternalStore(sinCambios, navegadorDeRed, () => null);
  if (red) return <AvisoNavegadorDeRed red={red} />;
  return (
    <form action={accionGoogle}>
      <input type="hidden" name="volver" value={volver} />
      <BotonEnviar className="boton w-full border border-borde bg-white text-[#1f1f1f] hover:bg-white/90" cargando={t.auth.abriendoGoogle}>
        <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {registro ? t.auth.googleRegistro : t.auth.google}
      </BotonEnviar>
    </form>
  );
}
