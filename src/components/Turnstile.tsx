"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n/cliente";
import { plantilla } from "@/lib/i18n/formato";
import { enlaceNavegadorExterno, navegadorDeRed } from "@/lib/instalar";

/**
 * CAPTCHA de Cloudflare Turnstile (invisible o de un clic). El token viaja en
 * el campo oculto `captcha` y lo verifica Supabase Auth (que guarda la clave
 * secreta). Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY el componente no dibuja nada.
 *
 * `reinicio`: cualquier valor que cambie cuando el envío falle, para pedir un
 * token nuevo (cada token sirve una sola vez).
 *
 * `onEstado`: avisa al formulario si ya hay token ("lista"), si todavía se
 * espera ("esperando") o si la casilla no cargó ("fallo"), para que el botón
 * no envíe sin token. La casilla sigue protegiendo igual: Supabase rechaza
 * cualquier envío sin token válido.
 */
const CLAVE_SITIO = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const URL_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Si en este tiempo no llega el token, se muestra el aviso (el widget sigue intentando por debajo). */
const ESPERA_MAXIMA_MS = 12_000;

/** "marcar": la casilla cargó y pide que la persona la toque (no es un fallo). */
export type EstadoCasilla = "esperando" | "marcar" | "lista" | "fallo";

interface ApiTurnstile {
  render: (contenedor: HTMLElement, opciones: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: ApiTurnstile;
  }
}

let cargando: Promise<ApiTurnstile> | null = null;
function cargarTurnstile() {
  if (typeof window === "undefined") return Promise.reject(new Error("sin ventana"));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!cargando) {
    cargando = new Promise<ApiTurnstile>((resolver, rechazar) => {
      const s = document.createElement("script");
      s.src = URL_SCRIPT;
      s.async = true;
      s.onload = () => (window.turnstile ? resolver(window.turnstile) : rechazar(new Error("turnstile no disponible")));
      s.onerror = () => {
        // Se permite volver a intentar la carga con «Volver a intentar».
        s.remove();
        cargando = null;
        rechazar(new Error("no se pudo cargar turnstile"));
      };
      document.head.appendChild(s);
    });
  }
  return cargando;
}

const sinCambios = () => () => {};

/** Estado de la casilla para el formulario. Sin clave de sitio no hay casilla y el botón queda libre. */
export function useCasilla() {
  return useState<EstadoCasilla>(CLAVE_SITIO ? "esperando" : "lista");
}

export function Turnstile({ reinicio, onEstado }: { reinicio?: unknown; onEstado?: (e: EstadoCasilla) => void }) {
  const { t, idioma } = useT();
  const contenedor = useRef<HTMLDivElement>(null);
  // El token va en estado de React (campo controlado). Un campo oculto con defaultValue y valor puesto a mano
  // se borraba en el siguiente render: en un input hidden, value y defaultValue son el mismo atributo y React
  // lo devolvía a "" en cuanto la casilla avisaba "lista". Por eso el 30 y 31 dic los envíos llegaban sin token.
  const [token, setToken] = useState("");
  const tokenActual = useRef("");
  const widget = useRef<string | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const avisar = useRef(onEstado);
  useEffect(() => {
    avisar.current = onEstado;
  }, [onEstado]);
  const [estado, setEstado] = useState<EstadoCasilla>(CLAVE_SITIO ? "esperando" : "lista");
  const [intento, setIntento] = useState(0);
  const red = useSyncExternalStore(sinCambios, navegadorDeRed, () => null);

  const actual = useRef<EstadoCasilla>(CLAVE_SITIO ? "esperando" : "lista");
  function ponerToken(v: string) {
    tokenActual.current = v;
    setToken(v);
  }
  function cambiar(e: EstadoCasilla) {
    actual.current = e;
    setEstado(e);
    avisar.current?.(e);
  }
  function esperar() {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      // Solo es fallo si la casilla ni siquiera apareció; si pide que la toquen, se espera a la persona.
      if (!tokenActual.current && actual.current === "esperando") cambiar("fallo");
    }, ESPERA_MAXIMA_MS);
  }

  useEffect(() => {
    if (!CLAVE_SITIO || !contenedor.current) return;
    let activo = true;
    const el = contenedor.current;
    // Al cambiar de idioma o volver a intentar, la casilla se dibuja de nuevo: se espera otra vez.
    ponerToken("");
    if (actual.current !== "esperando") cambiar("esperando");
    esperar();
    cargarTurnstile()
      .then((api) => {
        if (!activo || widget.current) return;
        widget.current = api.render(el, {
          sitekey: CLAVE_SITIO,
          theme: "dark",
          size: "flexible",
          language: idioma,
          callback: (nuevo: string) => {
            ponerToken(nuevo);
            if (temporizador.current) clearTimeout(temporizador.current);
            cambiar("lista");
          },
          "before-interactive-callback": () => {
            if (temporizador.current) clearTimeout(temporizador.current);
            cambiar("marcar");
          },
          "expired-callback": () => {
            ponerToken("");
            cambiar("esperando");
            esperar();
          },
          "error-callback": () => {
            ponerToken("");
            cambiar("fallo");
          },
        });
      })
      .catch((e: unknown) => {
        console.warn("[turnstile]", e instanceof Error ? e.message : e);
        if (activo) cambiar("fallo");
      });
    return () => {
      activo = false;
      if (temporizador.current) clearTimeout(temporizador.current);
      if (widget.current && window.turnstile) {
        try {
          window.turnstile.remove(widget.current);
        } catch {}
      }
      widget.current = null;
    };
    // `esperar` y `cambiar` solo usan refs y setState estables.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idioma, intento]);

  // Tras un envío fallido el token ya se gastó: se pide otro.
  useEffect(() => {
    if (!reinicio || !widget.current || !window.turnstile) return;
    try {
      window.turnstile.reset(widget.current);
    } catch {}
    ponerToken("");
    cambiar("esperando");
    esperar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reinicio]);

  function reintentar() {
    ponerToken("");
    cambiar("esperando");
    if (widget.current && window.turnstile) {
      try {
        window.turnstile.reset(widget.current);
        esperar();
        return;
      } catch {}
    }
    setIntento((n) => n + 1); // vuelve a cargar el script y dibujar la casilla
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      window.prompt(t.auth.copiarEnlace, window.location.href);
    }
  }

  if (!CLAVE_SITIO) return null;
  return (
    <div className="space-y-3">
      <div ref={contenedor} className="min-h-[65px]" />
      <input type="hidden" name="captcha" value={token} readOnly />
      {estado === "fallo" && (
        <div role="status" className="space-y-3 rounded-xl border border-oro/40 bg-oro/5 p-4 text-sm">
          <p>{red ? plantilla(t.auth.casillaRed, { red }) : t.auth.casillaNoCarga}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={reintentar} className="boton boton-fantasma flex-1 justify-center">{t.auth.reintentarCasilla}</button>
            {red ? (
              <a href={enlaceNavegadorExterno()} className="boton boton-primario flex-1 justify-center">{t.auth.abrirNavegador}</a>
            ) : (
              <button type="button" onClick={copiar} className="boton boton-fantasma flex-1 justify-center">{t.auth.copiarEnlace}</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
