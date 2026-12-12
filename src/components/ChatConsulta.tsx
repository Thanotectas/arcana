"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Send, Sparkles } from "lucide-react";
import { BotonVoz } from "./BotonVoz";
import { useT } from "@/lib/i18n/cliente";
import { plantilla } from "@/lib/i18n/formato";
import { extraerError, limpiarMarcas } from "@/lib/lecturas/marcas";

export interface CartaChat {
  id: string;
  nombre: string;
  invertida: boolean;
  imagen: string;
}

export interface ProductoChat {
  clave: string;
  nombre: string;
  href: string;
  costoTexto: string;
}

interface Mensaje {
  clave: string;
  rol: "persona" | "sibila";
  texto: string;
  estado?: "escribiendo" | "error";
}

interface Consulta {
  id: string;
  venceEn: string;
  cartas: (CartaChat | null)[];
}

const MARCA = /«(CARTA|PRODUCTO):([a-z0-9-]{1,30})»/g;

function formatoTiempo(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Consulta privada con Sibila: chat cobrado por tiempo. El reloj corre en
 * pantalla; al terminar se puede sumar otro bloque. Sibila abre la
 * conversación, muestra cartas con la marca «CARTA:n» (aquí, la imagen) y
 * recomienda lecturas con «PRODUCTO:clave» (aquí, un botón a esa página).
 */
export function ChatConsulta({
  inicial,
  mensajesIniciales,
  primeraGratis,
  minutosGratis,
  minutosBloque,
  costoBloque,
  creditos,
  compras,
  productos,
}: {
  inicial: Consulta | null;
  mensajesIniciales: { rol: "persona" | "sibila"; texto: string }[];
  primeraGratis: boolean;
  minutosGratis: number;
  minutosBloque: number;
  costoBloque: number;
  creditos: number;
  compras: boolean;
  productos: ProductoChat[];
}) {
  const { t } = useT();
  const tx = t.consulta;
  const [consulta, setConsulta] = useState<Consulta | null>(inicial);
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => mensajesIniciales.map((m, i) => ({ clave: `i${i}`, ...m })));
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<"sin_creditos" | "fallo" | "espera" | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  const final = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, []);
  useEffect(() => {
    final.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes]);

  const porClave = new Map(productos.map((p) => [p.clave, p]));
  const abriendo = useRef(false);

  /** Lee la respuesta que se transmite y la va pintando en el mensaje de Sibila con esa clave. */
  async function leer(res: Response, clave: string) {
    const lector = res.body!.getReader();
    const decodificador = new TextDecoder();
    let acumulado = "";
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      acumulado += decodificador.decode(value, { stream: true });
      const limpio = limpiarMarcas(acumulado);
      setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, texto: limpio } : m)));
    }
    const error = extraerError(acumulado);
    setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, estado: error ? "error" : undefined } : m)));
  }

  /** Sibila abre la consulta (solo si todavía no hay mensajes). */
  async function abrir(id: string) {
    if (abriendo.current) return;
    abriendo.current = true;
    const clave = `inicio-${id}`;
    setMensajes((v) => (v.length ? v : [{ clave, rol: "sibila", texto: "", estado: "escribiendo" }]));
    try {
      const res = await fetch(`/api/consulta/${id}/mensaje`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inicio: true }),
      });
      if (!res.ok || !res.body) {
        setMensajes((v) => v.filter((m) => m.clave !== clave));
        return;
      }
      await leer(res, clave);
    } catch {
      setMensajes((v) => v.filter((m) => m.clave !== clave));
    }
  }

  useEffect(() => {
    // Una consulta abierta sin mensajes (recién pagada, o la página se recargó antes del saludo): Sibila saluda.
    if (!inicial || mensajesIniciales.length > 0 || new Date(inicial.venceEn).getTime() <= Date.now()) return;
    const espera = setTimeout(() => void abrir(inicial.id), 0);
    return () => clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restante = consulta ? new Date(consulta.venceEn).getTime() - ahora : 0;
  const activa = Boolean(consulta) && restante > 0;

  async function empezar() {
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch("/api/consulta", { method: "POST" });
      if (res.status === 402) return setAviso("sin_creditos");
      if (!res.ok) return setAviso("fallo");
      const d = (await res.json()) as { id: string; venceEn: string; cartas: (CartaChat | null)[] };
      const nueva = consulta?.id !== d.id;
      if (nueva) setMensajes([]);
      setConsulta({ id: d.id, venceEn: d.venceEn, cartas: d.cartas });
      if (nueva) {
        abriendo.current = false;
        void abrir(d.id);
      }
    } catch {
      setAviso("fallo");
    } finally {
      setOcupado(false);
    }
  }

  async function extender() {
    if (!consulta) return empezar();
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch(`/api/consulta/${consulta.id}/extender`, { method: "POST" });
      if (res.status === 402) return setAviso("sin_creditos");
      if (!res.ok) return setAviso("fallo");
      const d = (await res.json()) as { venceEn: string };
      setConsulta({ ...consulta, venceEn: d.venceEn });
    } catch {
      setAviso("fallo");
    } finally {
      setOcupado(false);
    }
  }

  async function enviar() {
    const mensaje = texto.trim();
    if (!consulta || !activa || !mensaje || ocupado) return;
    setOcupado(true);
    setAviso(null);
    const clave = `m${Date.now()}`;
    setMensajes((v) => [...v, { clave: `${clave}p`, rol: "persona", texto: mensaje }, { clave, rol: "sibila", texto: "", estado: "escribiendo" }]);
    setTexto("");
    try {
      const res = await fetch(`/api/consulta/${consulta.id}/mensaje`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje }),
      });
      if (!res.ok || !res.body) {
        setMensajes((v) => v.filter((m) => m.clave !== clave && m.clave !== `${clave}p`));
        setTexto(mensaje);
        setAviso(res.status === 429 ? "espera" : res.status === 402 ? "sin_creditos" : "fallo");
        return;
      }
      await leer(res, clave);
    } catch {
      setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, estado: "error" } : m)));
    } finally {
      setOcupado(false);
    }
  }

  function textoSibila(m: Mensaje) {
    const partes: React.ReactNode[] = [];
    let desde = 0;
    for (const coincidencia of m.texto.matchAll(MARCA)) {
      const antes = m.texto.slice(desde, coincidencia.index).trim();
      if (antes) partes.push(<p key={`t${desde}`} className="whitespace-pre-line">{antes}</p>);
      const producto = coincidencia[1] === "PRODUCTO" ? porClave.get(coincidencia[2]) : undefined;
      if (producto) {
        partes.push(
          <Link
            key={`p${coincidencia.index}`}
            href={producto.href}
            target="_blank"
            className="my-2 flex items-center justify-between gap-3 rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 font-display text-oro-suave hover:bg-oro/20"
          >
            <span>
              {producto.nombre}
              {producto.costoTexto && <span className="ml-2 text-xs text-texto-suave">{producto.costoTexto}</span>}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </Link>,
        );
      }
      const carta = coincidencia[1] === "CARTA" ? consulta?.cartas[Number(coincidencia[2]) - 1] : undefined;
      if (carta) {
        partes.push(
          <figure key={`c${coincidencia.index}`} className="my-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={carta.imagen} alt={carta.nombre} className={`w-20 rounded-lg border border-oro/40 shadow ${carta.invertida ? "rotate-180" : ""}`} />
            <figcaption className="font-display text-oro-suave">
              {carta.nombre}
              {carta.invertida && <span className="block text-xs text-texto-suave">{tx.invertida}</span>}
            </figcaption>
          </figure>,
        );
      }
      desde = (coincidencia.index ?? 0) + coincidencia[0].length;
    }
    // Mientras se escribe, una marca a medio llegar no se muestra.
    const resto = m.texto.slice(desde).replace(/«[A-Z]*:?[a-z0-9-]*$/, "").trim();
    if (resto) partes.push(<p key="fin" className="whitespace-pre-line">{resto}</p>);
    return partes;
  }

  return (
    <section className="tarjeta flex min-h-[60vh] flex-col gap-4 border-violeta/30 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-xl">
          <Sparkles className="h-5 w-5 text-oro-suave" aria-hidden />
          {tx.sibila}
        </p>
        {consulta && (
          <p className={`flex items-center gap-1.5 text-sm tabular-nums ${activa && restante < 60_000 ? "text-peligro" : "text-texto-suave"}`} role="timer">
            <Clock className="h-4 w-4" aria-hidden />
            {activa ? plantilla(tx.quedan, { t: formatoTiempo(restante) }) : tx.agotado}
          </p>
        )}
      </div>

      <ol className="flex-1 space-y-3 overflow-y-auto">
        {!consulta && <li className="max-w-[92%] rounded-2xl rounded-bl-sm border border-borde bg-superficie-2/60 px-4 py-3 text-sm">{tx.saludo}</li>}
        {mensajes.map((m) =>
          m.rol === "persona" ? (
            <li key={m.clave} className="ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-sm bg-violeta/20 px-4 py-2.5 text-sm">
              {m.texto}
            </li>
          ) : (
            <li key={m.clave} className="max-w-[92%] space-y-2 rounded-2xl rounded-bl-sm border border-borde bg-superficie-2/60 px-4 py-3 text-sm">
              {m.estado === "error" ? (
                <p className="text-peligro">{tx.fallo}</p>
              ) : m.texto ? (
                <>
                  {textoSibila(m)}
                  {m.estado === "escribiendo" && <span className="cursor-escritura" aria-hidden />}
                </>
              ) : (
                <p className="animate-pulse text-texto-suave">{tx.escribiendo}</p>
              )}
            </li>
          ),
        )}
        <div ref={final} />
      </ol>

      {aviso && (
        <p className="text-sm text-peligro" role="alert">
          {aviso === "sin_creditos" ? (
            <>
              {tx.sinCreditos}{" "}
              {compras && (
                <Link href="/creditos" className="underline">
                  {tx.comprar}
                </Link>
              )}
            </>
          ) : aviso === "espera" ? (
            tx.espera
          ) : (
            tx.fallo
          )}
        </p>
      )}

      {activa ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            enviar();
          }}
        >
          <textarea
            className="campo"
            rows={2}
            maxLength={600}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={tx.placeholder}
            disabled={ocupado}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviar();
              }
            }}
          />
          <div className="flex items-center justify-between gap-3">
            <BotonVoz valor={texto} onChange={(v) => setTexto(v.slice(0, 600))} disabled={ocupado} />
            <button type="submit" className="boton boton-primario" disabled={ocupado || !texto.trim()}>
              <Send className="h-4 w-4" aria-hidden />
              {tx.enviar}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3 text-center">
          {consulta ? (
            <button type="button" className="boton boton-primario" onClick={extender} disabled={ocupado}>
              {plantilla(tx.extender, { m: minutosBloque, c: costoBloque })}
            </button>
          ) : (
            <>
              <p className="text-sm text-texto-suave">
                {primeraGratis ? plantilla(tx.gratis, { n: minutosGratis }) : plantilla(tx.precio, { m: minutosBloque, c: costoBloque })}
              </p>
              <button type="button" className="boton boton-primario" onClick={empezar} disabled={ocupado || (!primeraGratis && creditos < costoBloque && !compras)}>
                {primeraGratis ? tx.empezarGratis : tx.empezar}
              </button>
            </>
          )}
        </div>
      )}
      <p className="text-xs text-texto-suave">{tx.aviso}</p>
    </section>
  );
}
