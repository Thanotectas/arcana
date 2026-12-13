"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { ArrowRight, Clock, Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { useT } from "@/lib/i18n/cliente";
import { plantilla } from "@/lib/i18n/formato";
import type { ProductoChat } from "./ChatConsulta";
import { GraficoConsulta } from "./GraficoConsulta";
import type { GraficoVivo } from "@/lib/en-vivo-graficos";
import { VideoSibila } from "./VideoSibila";
import { sonidos } from "@/lib/sonidos-consulta";
import { dorsoDe, type SistemaPiezas } from "@/lib/consulta-marcas";
import { reducirFoto } from "@/lib/foto-cliente";
import type { Tarifa } from "@/lib/consulta-tarifas";

interface CartaVoz {
  id: string;
  nombre: string;
  invertida: boolean;
  imagen: string;
  claves: string;
}

interface Llamada {
  id: string;
  venceEn: string;
  cartas: (CartaVoz | null)[];
}


function formatoTiempo(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Segundos que le quedan a la llamada, con medio minuto de margen para despedirse. */
function segundosDeLlamada(venceEn: string) {
  return Math.max(60, Math.round((new Date(venceEn).getTime() - Date.now()) / 1000) + 30);
}

/** Llamada de voz con Sibila (agente de ElevenLabs con su voz). Ver LlamadaSibilaInterna. */
export function LlamadaSibila(props: Parameters<typeof LlamadaSibilaInterna>[0]) {
  return (
    <ConversationProvider>
      <LlamadaSibilaInterna {...props} />
    </ConversationProvider>
  );
}

/**
 * La persona habla y Sibila responde con su voz, en el idioma en que le hablen. Mientras hablan, Sibila puede pedirle
 * que escoja cartas (aparece la baraja boca abajo y lo que escoge vuelve a Sibila) y mostrarle una lectura de Arcana.
 * El reloj corre en pantalla; al terminar la sesión se cuelga y lo que se dijo se guarda para su memoria.
 */
function LlamadaSibilaInterna({
  primeraGratis,
  minutosGratis,
  guardados,
  sesiones,
  creditos,
  compras,
  productos,
}: {
  primeraGratis: boolean;
  minutosGratis: number;
  /** Segundos que guardó al colgar antes de tiempo en llamadas anteriores. */
  guardados: number;
  sesiones: readonly Tarifa[];
  creditos: number;
  compras: boolean;
  productos: ProductoChat[];
}) {
  const { t } = useT();
  const tx = t.consulta;
  const [llamada, setLlamada] = useState<Llamada | null>(null);
  const [aviso, setAviso] = useState<"sin_creditos" | "fallo" | "microfono" | "voz" | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [guardado, setGuardado] = useState(guardados);
  const guardadoRef = useRef(guardados);
  const [recienGuardado, setRecienGuardado] = useState(0);
  const [ahora, setAhora] = useState(() => Date.now());
  const [pedido, setPedido] = useState<number>(0);
  const [sistema, setSistema] = useState<SistemaPiezas>("tarot");
  const [fotoPedida, setFotoPedida] = useState<string | null>(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  // Runas, Lenormand y baraja española de esta llamada (el tarot va en llamada.cartas, la baraja de la consulta).
  const [mazos, setMazos] = useState<Record<string, CartaVoz[]>>({});
  const resolverFoto = useRef<((texto: string) => void) | null>(null);
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const [reveladas, setReveladas] = useState<CartaVoz[]>([]);
  // La carta astral, la revolución solar, el cielo de hoy o la sinastría que Sibila dibuja mientras la lee.
  const [grafico, setGrafico] = useState<{ n: number; g: GraficoVivo } | null>(null);
  const [producto, setProducto] = useState<ProductoChat | null>(null);
  const [subtitulo, setSubtitulo] = useState("");
  const [usadas, setUsadas] = useState(0);
  const [nivel, setNivel] = useState(0);
  const resolverEleccion = useRef<((texto: string) => void) | null>(null);
  const transcripcion = useRef<{ rol: "persona" | "sibila"; texto: string }[]>([]);
  const llamadaRef = useRef<Llamada | null>(null);
  const porClave = new Map(productos.map((p) => [p.clave, p]));

  const conversacion = useConversation({
    clientTools: {
      elegir_cartas: async ({ cantidad, sistema: pedidoSistema }: { cantidad?: number; sistema?: string }) => {
        const n = Math.min(3, Math.max(1, Number(cantidad) || 1));
        setSistema(pedidoSistema === "runas" || pedidoSistema === "lenormand" || pedidoSistema === "baraja" ? pedidoSistema : "tarot");
        sonidos.barajar();
        setSeleccion([]);
        setPedido(n);
        return new Promise<string>((resolver) => {
          resolverEleccion.current = resolver;
        });
      },
      // Lecturas con foto: aparece el botón para tomarla o subirla; el servidor la mira y Sibila recibe lo que se ve.
      pedir_foto: async ({ tema }: { tema?: string }) => {
        setFotoPedida(String(tema ?? "taza"));
        return new Promise<string>((resolver) => {
          resolverFoto.current = resolver;
        });
      },
      // Carta astral, revolución solar, cielo de hoy o sinastría: el servidor la calcula, aquí se dibuja y Sibila recibe los datos reales.
      mostrar_grafico: async ({ tipo, datos }: { tipo?: string; datos?: string }) => {
        const res = await fetch("/api/consulta/grafico", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, texto: String(datos ?? "") }) }).catch(() => null);
        const d = res?.ok ? ((await res.json().catch(() => ({}))) as { grafico?: GraficoVivo; entrada?: string; falta?: string }) : {};
        if (d.falta) return d.falta;
        if (!d.grafico) return "No se pudo calcular ahora: sigue la lectura con lo que sabes, sin inventar posiciones.";
        const g = d.grafico;
        setGrafico((antes) => ({ n: (antes?.n ?? 0) + 1, g }));
        return `Gráfico dibujado en la pantalla de la persona. Datos CALCULADOS (reales, úsalos tal cual):\n${d.entrada ?? ""}`;
      },
      mostrar_lectura: ({ clave }: { clave?: string }) => {
        const p = porClave.get(String(clave ?? ""));
        if (p) setProducto(p);
        return p ? "Botón mostrado." : "Esa clave no existe.";
      },
    },
    onMessage: ({ message, source }: { message: string; source: string }) => {
      const rol = source === "user" ? "persona" : "sibila";
      transcripcion.current.push({ rol, texto: message });
      if (rol === "sibila") setSubtitulo(message);
    },
    onDisconnect: () => {
      void guardarTranscripcion();
      void guardarMinutos();
    },
    onError: () => setAviso("voz"),
  });

  const conectada = conversacion.status === "connected";
  const restante = llamada ? new Date(llamada.venceEn).getTime() - ahora : 0;

  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, []);

  // Volumen de su voz, para que en pantalla hable cuando suena y escuche en las pausas.
  useEffect(() => {
    if (!conectada) return;
    const medidor = setInterval(() => setNivel(conversacion.isSpeaking ? conversacion.getOutputVolume() : 0), 100);
    return () => clearInterval(medidor);
  }, [conectada, conversacion]);

  // Se acabó el tiempo: Sibila se despide sola (el agente lo sabe) y aquí se cuelga con unos segundos de margen.
  useEffect(() => {
    if (conectada && llamada && restante < -5000) conversacion.endSession();
  }, [conectada, llamada, restante, conversacion]);

  // Ambiente de su mesa (velas) muy bajito mientras dura la llamada.
  useEffect(() => {
    sonidos.ambiente(conectada);
    return () => sonidos.ambiente(false);
  }, [conectada]);

  async function guardarTranscripcion() {
    const actual = llamadaRef.current;
    const mensajes = transcripcion.current.splice(0);
    if (!actual || !mensajes.length) return;
    await fetch(`/api/consulta/${actual.id}/transcripcion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensajes }),
      keepalive: true,
    }).catch(() => {});
  }

  // Colgó antes de tiempo: lo que quedaba se guarda para otro día (la base ignora los minutos gratis).
  async function guardarMinutos() {
    const actual = llamadaRef.current;
    if (!actual || new Date(actual.venceEn).getTime() - Date.now() < 30_000) return;
    const res = await fetch(`/api/consulta/${actual.id}/pausar`, { method: "POST", keepalive: true }).catch(() => null);
    const d = res?.ok ? ((await res.json().catch(() => ({}))) as { guardados?: number }) : {};
    const total = d.guardados ?? 0;
    const antes = guardadoRef.current;
    guardadoRef.current = total;
    setGuardado(total);
    if (total > antes) {
      setRecienGuardado(total - antes);
      setLlamada(null);
      llamadaRef.current = null;
    }
  }

  async function llamar(minutos: number, conGuardados = false) {
    setOcupado(true);
    setAviso(null);
    setRecienGuardado(0);
    try {
      // El micrófono primero: sin permiso no se cobra nada.
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        flujo.getTracks().forEach((p) => p.stop());
      } catch {
        return setAviso("microfono");
      }
      const res = await fetch("/api/consulta/voz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ minutos, guardados: conGuardados }) });
      if (res.status === 402) return setAviso("sin_creditos");
      if (!res.ok) return setAviso(res.status === 503 || res.status === 502 ? "voz" : "fallo");
      const d = (await res.json()) as { id: string; venceEn: string; signedUrl: string; cartas: (CartaVoz | null)[]; mazos?: Record<string, CartaVoz[]>; variables: Record<string, string>; idioma: string; voz: string | null };
      setMazos(d.mazos ?? {});
      if (conGuardados) {
        setGuardado(0);
        guardadoRef.current = 0;
      }
      const nueva = { id: d.id, venceEn: d.venceEn, cartas: d.cartas };
      setLlamada(nueva);
      llamadaRef.current = nueva;
      setUsadas(0);
      setReveladas([]);
      setGrafico(null);
      setProducto(null);
      const segundos = segundosDeLlamada(d.venceEn);
      conversacion.startSession({
        signedUrl: d.signedUrl,
        dynamicVariables: d.variables,
        overrides: {
          agent: { language: d.idioma as never },
          conversation: { maxDurationSeconds: segundos },
          tts: { ...(d.voz ? { voiceId: d.voz } : {}), speed: 1.08 },
        },
      });
    } catch {
      setAviso("fallo");
    } finally {
      setOcupado(false);
    }
  }

  async function sumar(minutos: number) {
    if (!llamada) return;
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch(`/api/consulta/${llamada.id}/extender`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ minutos }) });
      if (res.status === 402) return setAviso("sin_creditos");
      if (!res.ok) return setAviso("fallo");
      const d = (await res.json()) as { venceEn: string };
      const actual = { ...llamada, venceEn: d.venceEn };
      setLlamada(actual);
      llamadaRef.current = actual;
      if (!conectada) await llamar(minutos === sesiones[0].minutos ? sesiones[0].minutos : minutos);
    } finally {
      setOcupado(false);
    }
  }

  async function enviarFoto(archivo: File | undefined) {
    if (!archivo || !fotoPedida || !resolverFoto.current) return;
    setSubiendoFoto(true);
    try {
      const dataUrl = await reducirFoto(archivo);
      const res = await fetch("/api/consulta/foto-voz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tema: fotoPedida, base64: dataUrl.split(",")[1] }) });
      const d = (await res.json().catch(() => ({}))) as { descripcion?: string };
      resolverFoto.current(d.descripcion ? `Lo que se ve en la foto (${fotoPedida}): ${d.descripcion} Nombra lo que ves y luego interprétalo para su pregunta.` : "No se pudo leer la foto: pídele con cariño que la tome otra vez, con más luz.");
    } catch {
      resolverFoto.current("No se pudo subir la foto: pídele con cariño que lo intente otra vez.");
    } finally {
      resolverFoto.current = null;
      setFotoPedida(null);
      setSubiendoFoto(false);
    }
  }

  function confirmarEleccion() {
    if (!llamada || !resolverEleccion.current) return;
    if (sistema !== "tarot") {
      // Runas, Lenormand o baraja española: salen de su propio mazo y no vuelven a él.
      const mazo = mazos[sistema] ?? [];
      const escogidas = seleccion.map((i) => mazo[i]).filter((c): c is CartaVoz => Boolean(c));
      setMazos((m) => ({ ...m, [sistema]: mazo.filter((_, i) => !seleccion.includes(i)) }));
      setReveladas((r) => [...r, ...escogidas]);
      escogidas.forEach((_, i) => setTimeout(() => sonidos.voltear(), 250 + i * 450));
      setPedido(0);
      resolverEleccion.current(`La persona escogió ${escogidas.length} pieza(s), en este orden: ${escogidas.map((c, i) => `${i + 1}) ${c.claves}`).join("; ")}. Revélalas una por una y léelas con la tradición de ese sistema.`);
      resolverEleccion.current = null;
      return;
    }
    const libres = llamada.cartas.slice(usadas);
    const escogidas = seleccion.map((i) => libres[i]).filter((c): c is CartaVoz => Boolean(c));
    // Las escogidas salen de la baraja; las demás quedan para la próxima tirada.
    const resto = libres.filter((_, i) => !seleccion.includes(i));
    const nueva = { ...llamada, cartas: [...llamada.cartas.slice(0, usadas), ...escogidas, ...resto] };
    setUsadas(usadas + escogidas.length);
    setLlamada(nueva);
    llamadaRef.current = nueva;
    setReveladas((r) => [...r, ...escogidas]);
    escogidas.forEach((_, i) => setTimeout(() => sonidos.voltear(), 250 + i * 450));
    setPedido(0);
    resolverEleccion.current(`La persona escogió ${escogidas.length} carta(s), en este orden: ${escogidas.map((c, i) => `${i + 1}) ${c.claves}`).join("; ")}. Revélalas una por una y léelas para su pregunta.`);
    resolverEleccion.current = null;
  }

  const libres = llamada ? (sistema === "tarot" ? Math.max(0, llamada.cartas.length - usadas) : (mazos[sistema]?.length ?? 0)) : 0;
  const estado = conversacion.status === "connecting" ? tx.conectando : conectada ? (conversacion.isSpeaking ? tx.hablandoVoz : tx.escuchando) : "";

  return (
    <section className="tarjeta flex min-h-[70vh] flex-col items-center gap-5 border-violeta/30 p-4 text-center sm:p-6">
      <div className="flex w-full items-center justify-between text-sm text-texto-suave">
        <span>{estado}</span>
        {llamada && (
          <span className={`flex items-center gap-1.5 tabular-nums ${restante < 60_000 ? "text-peligro" : ""}`} role="timer">
            <Clock className="h-4 w-4" aria-hidden />
            {restante > 0 ? plantilla(tx.quedan, { t: formatoTiempo(restante) }) : tx.agotado}
          </span>
        )}
      </div>

      <div className="relative w-full max-w-sm">
        <VideoSibila nivel={conectada ? nivel : 0} etiqueta={tx.enVivoPrivado} alt={tx.sibila} className={`aspect-[4/5] w-full sm:aspect-[4/3] ${conectada ? "ring-2 ring-oro/60" : ""}`} />
        {conectada && subtitulo && (
          <p className="absolute inset-x-3 bottom-3 rounded-lg bg-black/60 px-3 py-2 text-sm italic text-white backdrop-blur-sm">{subtitulo}</p>
        )}
      </div>
      <p className="font-display text-2xl">{tx.sibila}</p>
      {!conectada && !llamada && <p className="max-w-md text-sm text-texto-suave">{tx.vozIntro}</p>}
      {grafico && <GraficoConsulta key={grafico.n} tipo={grafico.g.tipo} texto="" grafico={grafico.g} />}

      {pedido > 0 && libres > 0 && (
        <div className="w-full space-y-3 rounded-2xl border border-oro/30 bg-superficie-2/40 p-3">
          <p className="text-sm text-oro-suave">{plantilla(tx.elegir, { n: Math.min(pedido, libres) })}</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {Array.from({ length: libres }, (_, i) => {
              const marcada = seleccion.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSeleccion((s) => (marcada ? s.filter((x) => x !== i) : s.length < Math.min(pedido, libres) ? [...s, i] : s))}
                  className={`transition ${marcada ? "-translate-y-2 drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]" : "hover:-translate-y-1"}`}
                  aria-pressed={marcada}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dorsoDe(sistema, i)} alt="" className={`w-full rounded-md ${sistema === "runas" ? "" : "border"} ${marcada ? "border-oro" : "border-borde"}`} />
                </button>
              );
            })}
          </div>
          <button type="button" className="boton boton-primario w-full" disabled={seleccion.length !== Math.min(pedido, libres)} onClick={confirmarEleccion}>
            {tx.revelar}
          </button>
        </div>
      )}

      {fotoPedida && (
        <label className="boton boton-primario w-full max-w-sm cursor-pointer justify-center">
          {subiendoFoto ? tx.conectando : tx.subirFoto}
          <input type="file" accept="image/*" capture="environment" className="hidden" disabled={subiendoFoto} onChange={(e) => void enviarFoto(e.target.files?.[0])} />
        </label>
      )}

      {reveladas.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3">
          {reveladas.map((c) => (
            <figure key={c.id} className="w-24 animate-[aparecer_0.6s_ease-out]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.imagen} alt={c.nombre} className={`w-full rounded-lg border border-oro/40 shadow-lg ${c.invertida ? "rotate-180" : ""}`} />
              <figcaption className="mt-1 text-xs text-oro-suave">{c.nombre}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {producto && (
        <Link href={producto.href} target="_blank" className="flex w-full max-w-sm items-center justify-between gap-3 rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 font-display text-oro-suave hover:bg-oro/20">
          <span>
            {producto.nombre}
            {producto.costoTexto && <span className="ml-2 text-xs text-texto-suave">{producto.costoTexto}</span>}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </Link>
      )}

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
          ) : aviso === "microfono" ? (
            tx.microfono
          ) : aviso === "voz" ? (
            tx.vozNoDisponible
          ) : (
            tx.fallo
          )}
        </p>
      )}

      {recienGuardado >= 60 && !conectada && <p className="text-sm text-oro-suave">{plantilla(tx.seGuardaron, { m: Math.floor(recienGuardado / 60) })}</p>}

      <div className="mt-auto w-full space-y-3">
        {!conectada && !(llamada && restante > 0) && guardado >= 60 && (
          <div className="space-y-2 rounded-xl border border-oro/30 bg-oro/5 p-3">
            <p className="text-sm text-texto-suave">{plantilla(tx.guardados, { m: Math.floor(guardado / 60) })}</p>
            <button type="button" className="boton boton-primario" onClick={() => llamar(sesiones[0].minutos, true)} disabled={ocupado}>
              <Phone className="h-5 w-5" aria-hidden />
              {plantilla(tx.seguirGuardados, { m: Math.floor(guardado / 60) })}
            </button>
          </div>
        )}
        {conectada ? (
          <div className="flex justify-center gap-3">
            <button type="button" className="boton boton-fantasma" onClick={() => conversacion.setMuted(!conversacion.isMuted)} aria-label={conversacion.isMuted ? tx.activarMic : tx.silenciar}>
              {conversacion.isMuted ? <MicOff className="h-5 w-5" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
            </button>
            <button type="button" className="boton bg-peligro px-6 text-white hover:opacity-90" onClick={() => conversacion.endSession()}>
              <PhoneOff className="h-5 w-5" aria-hidden />
              {tx.colgar}
            </button>
          </div>
        ) : llamada && restante > 0 ? (
          <button type="button" className="boton boton-primario" onClick={() => llamar(sesiones[0].minutos)} disabled={ocupado}>
            <Phone className="h-5 w-5" aria-hidden />
            {tx.llamar}
          </button>
        ) : !llamada && primeraGratis ? (
          <>
            <p className="text-sm text-texto-suave">{plantilla(tx.vozGratis, { n: minutosGratis })}</p>
            <button type="button" className="boton boton-primario" onClick={() => llamar(sesiones[0].minutos)} disabled={ocupado}>
              <Phone className="h-5 w-5" aria-hidden />
              {tx.llamarGratis}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-texto-suave">{llamada ? tx.sumar : tx.elige}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {sesiones.map((s) => (
                <button
                  key={s.minutos}
                  type="button"
                  className="boton boton-primario"
                  onClick={() => (llamada ? sumar(s.minutos) : llamar(s.minutos))}
                  disabled={ocupado || (creditos < s.costo && !compras)}
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  {plantilla(tx.sesion, { m: s.minutos, c: s.costo })}
                  <span className="text-xs opacity-75">≈ {s.precio}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <p className="text-xs text-texto-suave">{tx.aviso}</p>
    </section>
  );
}
