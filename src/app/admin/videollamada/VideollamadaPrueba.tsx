"use client";

import { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, Track, type RemoteTrack } from "livekit-client";
import { dorsoDe, type SistemaPiezas } from "@/lib/consulta-marcas";
import { reducirFoto } from "@/lib/foto-cliente";
import { GraficoConsulta } from "@/components/GraficoConsulta";
import type { GraficoVivo } from "@/lib/en-vivo-graficos";

interface CartaVoz {
  id: string;
  nombre: string;
  invertida: boolean;
  imagen: string;
  claves: string;
}

interface Evento {
  event_type?: string;
  elevenlabs_event_type?: string;
  data?: Record<string, unknown>;
}


/**
 * Videollamada de prueba: entra a la sala de LiveKit que abre LiveAvatar, muestra el video del avatar y suena su voz,
 * publica el micrófono y atiende las herramientas del agente (elegir_cartas, mostrar_lectura) por el canal de datos:
 * llegan como client_tool_call en el tema «agent-response» y se responden con client_tool_result en «agent-control».
 */
export function VideollamadaPrueba({ avatares }: { avatares: { id: string; nombre: string }[] }) {
  const [avatar, setAvatar] = useState(avatares[0]?.id ?? "");
  const [estado, setEstado] = useState<"libre" | "conectando" | "en_llamada">("libre");
  const [error, setError] = useState("");
  const [, setSubtitulo] = useState("");
  const [mic, setMic] = useState<"activo" | "silenciado" | "bloqueado">("silenciado");
  const [texto, setTexto] = useState("");
  const [registro, setRegistro] = useState<string[]>([]);
  // Un mazo por sistema (tarot, runas, Lenormand, baraja española): lo que se escoge sale del mazo.
  const [mazos, setMazos] = useState<Record<string, CartaVoz[]>>({});
  const [pedido, setPedido] = useState<{ id: string; n: number; sistema: SistemaPiezas } | null>(null);
  const [foto, setFoto] = useState<{ id: string; tema: string } | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const [reveladas, setReveladas] = useState<CartaVoz[]>([]);
  const [grafico, setGrafico] = useState<{ n: number; g: GraficoVivo } | null>(null);
  const [inicio, setInicio] = useState(0);
  const [ahora, setAhora] = useState(0);
  const sala = useRef<Room | null>(null);
  const sesion = useRef("");
  const video = useRef<HTMLVideoElement>(null);
  const audios = useRef<HTMLDivElement>(null);
  const [audioBloqueado, setAudioBloqueado] = useState(false);

  const anotar = (linea: string) => setRegistro((r) => [`${new Date().toLocaleTimeString("es-CO")} ${linea}`, ...r].slice(0, 40));

  useEffect(() => {
    if (estado !== "en_llamada") return;
    const reloj = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(reloj);
  }, [estado]);

  useEffect(() => () => void colgar(), []);

  // Carta astral, revolución solar, cielo de hoy o sinastría: el servidor la calcula, aquí se dibuja y Sibila recibe los datos.
  async function dibujarGrafico(id: string, tipo: string, datos: string) {
    const res = await fetch("/api/consulta/grafico", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, texto: datos }) }).catch(() => null);
    const d = res?.ok ? ((await res.json().catch(() => ({}))) as { grafico?: GraficoVivo; entrada?: string; falta?: string }) : {};
    if (d.grafico) setGrafico((antes) => ({ n: (antes?.n ?? 0) + 1, g: d.grafico! }));
    responderHerramienta(id, d.falta ?? (d.grafico ? `Gráfico dibujado en la pantalla de la persona. Datos CALCULADOS (reales, úsalos tal cual):\n${d.entrada ?? ""}` : "No se pudo calcular ahora: sigue sin inventar posiciones."));
  }

  function responderHerramienta(id: string, resultado: string) {
    const mensaje = { event_type: "elevenlabs_agent_command", elevenlabs_event_type: "client_tool_result", data: { tool_call_id: id, result: resultado, is_error: false } };
    void sala.current?.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(mensaje)), { reliable: true, topic: "agent-control" });
    anotar(`→ resultado de herramienta: ${resultado.slice(0, 80)}`);
  }

  function alRecibir(texto: string) {
    let e: Evento;
    try {
      e = JSON.parse(texto) as Evento;
    } catch {
      return;
    }
    const tipo = e.elevenlabs_event_type ?? e.event_type ?? "?";
    const d = (e.data ?? {}) as Record<string, Record<string, unknown> | undefined>;
    if (tipo === "agent_response") {
      const t = String(d.agent_response_event?.agent_response ?? "");
      if (t) setSubtitulo(t);
      anotar(`Sibila: ${t.slice(0, 100)}`);
    } else if (tipo === "user_transcript") {
      anotar(`Tú: ${String(d.user_transcription_event?.user_transcript ?? "").slice(0, 100)}`);
    } else if (tipo === "client_tool_call") {
      const llamada = (d.client_tool_call ?? d) as { tool_name?: string; tool_call_id?: string; parameters?: Record<string, unknown> };
      const id = String(llamada.tool_call_id ?? "");
      anotar(`herramienta: ${llamada.tool_name} ${JSON.stringify(llamada.parameters ?? {})}`);
      if (llamada.tool_name === "elegir_cartas") {
        setSeleccion([]);
        const s = String(llamada.parameters?.sistema ?? "tarot");
        setPedido({ id, n: Math.min(3, Math.max(1, Number(llamada.parameters?.cantidad) || 1)), sistema: s === "runas" || s === "lenormand" || s === "baraja" ? s : "tarot" });
      } else if (llamada.tool_name === "pedir_foto") {
        setFoto({ id, tema: String(llamada.parameters?.tema ?? "taza") });
      } else if (llamada.tool_name === "mostrar_grafico") {
        void dibujarGrafico(id, String(llamada.parameters?.tipo ?? "carta"), String(llamada.parameters?.datos ?? ""));
      } else {
        responderHerramienta(id, llamada.tool_name === "mostrar_lectura" ? "Botón mostrado." : "Herramienta no disponible en la prueba.");
      }
    } else if (tipo !== "vad_score" && tipo !== "internal_tentative_agent_response") {
      anotar(`evento: ${tipo}`);
    }
    if (tipo === "session_stopped" || tipo === "session.stopped") void colgar();
  }

  async function llamar() {
    setError("");
    setEstado("conectando");
    try {
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        flujo.getTracks().forEach((p) => p.stop());
      } catch {
        anotar("sin permiso de micrófono: puedes escribirle a Sibila");
      }
      const res = await fetch("/api/admin/videollamada", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar }) });
      const d = (await res.json()) as { sesion?: string; url?: string; token?: string; mazos?: Record<string, CartaVoz[]>; detalle?: string; error?: string };
      if (!res.ok || !d.url || !d.token || !d.sesion) throw new Error(d.detalle ?? d.error ?? `HTTP ${res.status}`);
      sesion.current = d.sesion;
      setMazos(d.mazos ?? {});
      setReveladas([]);
      const room = new Room({ adaptiveStream: true, dynacast: true });
      sala.current = room;
      room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
        if (track.kind === Track.Kind.Video && video.current) track.attach(video.current);
        // Cada pista de audio con su propio reproductor: si comparten uno, la segunda tapa a la primera.
        if (track.kind === Track.Kind.Audio && audios.current) {
          const elemento = track.attach();
          elemento.autoplay = true;
          elemento.volume = 1;
          audios.current.appendChild(elemento);
          void elemento.play().catch(() => setAudioBloqueado(true));
        }
        anotar(`pista recibida: ${track.kind}`);
      });
      room.on(RoomEvent.DataReceived, (datos, _p, _k, tema) => {
        if (!tema || tema === "agent-response") alRecibir(new TextDecoder().decode(datos));
      });
      room.on(RoomEvent.Disconnected, () => setEstado("libre"));
      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        setAudioBloqueado(!room.canPlaybackAudio);
        anotar(room.canPlaybackAudio ? "audio habilitado" : "el navegador bloqueó el audio: toca «Activar sonido»");
      });
      await room.connect(d.url, d.token);
      await room.startAudio().catch(() => setAudioBloqueado(true));
      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        setMic("activo");
      } catch (e) {
        setMic("bloqueado");
        anotar(`micrófono no disponible: ${e instanceof Error ? e.message : String(e)}`);
      }
      setInicio(Date.now());
      setAhora(Date.now());
      setEstado("en_llamada");
      anotar("conectada a la sala");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setEstado("libre");
      await colgar();
    }
  }

  async function colgar() {
    const s = sesion.current;
    sesion.current = "";
    await sala.current?.disconnect().catch(() => {});
    sala.current = null;
    if (audios.current) audios.current.innerHTML = "";
    setPedido(null);
    setEstado("libre");
    if (s) await fetch("/api/admin/videollamada", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sesion: s }) }).catch(() => {});
  }

  // Un toque del usuario vuelve a arrancar cada reproductor de audio (Safari y Chrome a veces los dejan en pausa).
  async function reactivarSonido() {
    await sala.current?.startAudio().catch(() => {});
    const elementos = Array.from(audios.current?.querySelectorAll("audio") ?? []);
    for (const el of elementos) {
      el.muted = false;
      el.volume = 1;
      await el.play().catch(() => {});
    }
    setAudioBloqueado(false);
    anotar(elementos.length ? `sonido reactivado (${elementos.length} pista(s) de audio)` : "todavía no llegó ninguna pista de audio de Sibila");
  }

  async function alternarMic() {
    const room = sala.current;
    if (!room) return;
    const encender = mic !== "activo";
    try {
      await room.localParticipant.setMicrophoneEnabled(encender);
      setMic(encender ? "activo" : "silenciado");
      anotar(encender ? "micrófono activo" : "micrófono silenciado");
    } catch (e) {
      setMic("bloqueado");
      anotar(`micrófono no disponible: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  /** Escribirle a Sibila durante la videollamada: llega al agente como si se lo dijeran (user_message). */
  function enviarTexto() {
    const mensaje = texto.trim().slice(0, 600);
    if (!mensaje || !sala.current) return;
    const comando = { event_type: "elevenlabs_agent_command", elevenlabs_event_type: "user_message", data: { text: mensaje } };
    void sala.current.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(comando)), { reliable: true, topic: "agent-control" });
    anotar(`Tú (escrito): ${mensaje.slice(0, 100)}`);
    setTexto("");
  }

  function confirmar() {
    if (!pedido) return;
    const mazo = mazos[pedido.sistema] ?? [];
    const escogidas = seleccion.map((i) => mazo[i]).filter(Boolean);
    setMazos((m) => ({ ...m, [pedido.sistema]: mazo.filter((_, i) => !seleccion.includes(i)) }));
    setReveladas((r) => [...r, ...escogidas]);
    responderHerramienta(pedido.id, `La persona escogió ${escogidas.length} pieza(s), en este orden: ${escogidas.map((c, i) => `${i + 1}) ${c.claves}`).join("; ")}. Revélalas una por una y léelas con la tradición de ese sistema.`);
    setPedido(null);
  }

  async function enviarFoto(archivo: File | undefined) {
    if (!archivo || !foto) return;
    setSubiendo(true);
    try {
      const dataUrl = await reducirFoto(archivo);
      const res = await fetch("/api/consulta/foto-voz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tema: foto.tema, base64: dataUrl.split(",")[1] }) });
      const d = (await res.json().catch(() => ({}))) as { descripcion?: string };
      responderHerramienta(foto.id, d.descripcion ? `Lo que se ve en la foto (${foto.tema}): ${d.descripcion} Nombra lo que ves y luego interprétalo para su pregunta.` : "No se pudo leer la foto: pídele con cariño que la tome otra vez, con más luz.");
    } catch {
      responderHerramienta(foto.id, "No se pudo subir la foto: pídele con cariño que lo intente otra vez.");
    } finally {
      setFoto(null);
      setSubiendo(false);
    }
  }

  const libres = pedido ? (mazos[pedido.sistema]?.length ?? 0) : 0;
  const segundos = estado === "en_llamada" ? Math.max(0, 120 - Math.round((ahora - inicio) / 1000)) : 120;

  return (
    <section className="space-y-4">
      <div className="tarjeta flex flex-wrap items-center gap-3 p-4">
        <select className="campo" value={avatar} onChange={(e) => setAvatar(e.target.value)} disabled={estado !== "libre"}>
          {avatares.map((a) => (
            <option key={a.id} value={a.id}>{a.nombre}</option>
          ))}
        </select>
        {estado === "libre" ? (
          <button type="button" className="boton boton-primario" onClick={llamar}>Iniciar videollamada (2 min)</button>
        ) : (
          <button type="button" className="boton bg-peligro text-white" onClick={colgar}>{estado === "conectando" ? "Conectando…" : "Colgar"}</button>
        )}
        {estado === "en_llamada" && <span className="ml-auto tabular-nums text-texto-suave">⏱ {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")}</span>}
      </div>
      {error && <p className="text-sm text-peligro" role="alert">{error}</p>}
      {estado === "en_llamada" && (
        <div className="tarjeta space-y-3 p-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={`boton ${mic === "activo" ? "boton-primario" : "boton-fantasma"}`} onClick={alternarMic}>
              {mic === "activo" ? "🎙 Micrófono activo · silenciar" : "🎙 Activar micrófono"}
            </button>
            {mic === "bloqueado" && (
              <span className="text-sm text-peligro">El navegador no dejó usar el micrófono: revisa el permiso en el candado de la barra de direcciones, o escríbele.</span>
            )}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              enviarTexto();
            }}
          >
            <input className="campo flex-1" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escríbele a Sibila…" maxLength={600} />
            <button type="submit" className="boton boton-primario" disabled={!texto.trim()}>Enviar</button>
          </form>
        </div>
      )}


      <div className="relative overflow-hidden rounded-2xl border border-oro/30 bg-black">
        <video ref={video} autoPlay playsInline className="mx-auto aspect-video max-h-[55vh] w-full object-contain" />
        <div ref={audios} className="hidden" />
        {estado === "en_llamada" && (
          <button
            type="button"
            className={`boton absolute ${audioBloqueado ? "boton-primario left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : "boton-fantasma bottom-2 right-2 bg-black/60 text-sm"}`}
            onClick={() => void reactivarSonido()}
          >
            🔊 {audioBloqueado ? "Activar sonido" : "¿No la oyes? Toca aquí"}
          </button>
        )}
      </div>

      {grafico && <GraficoConsulta key={grafico.n} tipo={grafico.g.tipo} texto="" grafico={grafico.g} />}

      {foto && (
        <label className="boton boton-primario w-full cursor-pointer justify-center">
          {subiendo ? "Subiendo foto…" : `📷 Tomar o subir la foto (${foto.tema})`}
          <input type="file" accept="image/*" capture="environment" className="hidden" disabled={subiendo} onChange={(e) => void enviarFoto(e.target.files?.[0])} />
        </label>
      )}

      {pedido && libres > 0 && (
        <div className="tarjeta space-y-3 p-3">
          <p className="text-sm text-oro-suave">Elige {Math.min(pedido.n, libres)} carta(s)</p>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: libres }, (_, i) => {
              const marcada = seleccion.includes(i);
              return (
                <button key={i} type="button" aria-pressed={marcada} className={`transition ${marcada ? "-translate-y-2" : ""}`}
                  onClick={() => setSeleccion((s) => (marcada ? s.filter((x) => x !== i) : s.length < Math.min(pedido.n, libres) ? [...s, i] : s))}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dorsoDe(pedido.sistema, i)} alt="" className={`w-full rounded-md ${pedido.sistema === "runas" ? "" : "border"} ${marcada ? "border-oro" : "border-borde"}`} />
                </button>
              );
            })}
          </div>
          <button type="button" className="boton boton-primario w-full" disabled={seleccion.length !== Math.min(pedido.n, libres)} onClick={confirmar}>Revelar</button>
        </div>
      )}

      {reveladas.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {reveladas.map((c) => (
            <figure key={c.id} className="w-20 text-center text-xs text-oro-suave">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.imagen} alt={c.nombre} className={`w-full rounded-md ${c.invertida ? "rotate-180" : ""}`} />
              {c.nombre}
            </figure>
          ))}
        </div>
      )}

      <details className="tarjeta p-3 text-xs text-texto-suave">
        <summary className="cursor-pointer">Registro de la prueba (eventos de la sala)</summary>
        <ul className="mt-2 space-y-1 font-mono">
          {registro.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
