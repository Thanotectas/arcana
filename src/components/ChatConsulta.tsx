"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Clock, Send, Volume2, VolumeX } from "lucide-react";
import { BotonVoz } from "./BotonVoz";
import { GraficoConsulta } from "./GraficoConsulta";
import { VideoSibila } from "./VideoSibila";
import { useT } from "@/lib/i18n/cliente";
import { plantilla } from "@/lib/i18n/formato";
import { extraerError, limpiarMarcas } from "@/lib/lecturas/marcas";
import { dorsoDe, imagenDeMarca, normalizarMarcas, sinEtiquetasVoz, type SistemaPiezas } from "@/lib/consulta-marcas";
import { sonidos } from "@/lib/sonidos-consulta";
import { reducirFoto } from "@/lib/foto-cliente";
import type { Tarifa } from "@/lib/consulta-tarifas";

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
  /** Foto enviada en esta sesión (vista previa local; no se guarda). */
  foto?: string;
  hora?: string;
}

interface Consulta {
  id: string;
  venceEn: string;
  cartas: (CartaChat | null)[];
  /** Pagada por tiempo: lo que sobre se puede guardar (no los minutos gratis ni la pregunta suelta). */
  guardable?: boolean;
}

const MARCA = /«(CARTA|PRODUCTO|ELEGIR|FOTO|RUNA|LENORMAND|ESPANOLA|GRAFICO):([a-z0-9-]{1,30})»/g;
const AVATAR = "/marca/sibila/rostro-almanaque.jpg";
/** Un instante de silencio (MP3) para desbloquear el audio con el primer toque en el celular. */
const SILENCIO =
  "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq";

/** Pausa mínima antes de que se vea la respuesta: Sibila «lee» y empieza a escribir, como en un chat de verdad. */
const PAUSA_LECTURA_MS = 1400;

function formatoTiempo(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function horaActual() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** Cuántas cartas mostró ya Sibila (la siguiente de la baraja es esa + 1). */
function cartasUsadas(mensajes: Mensaje[]) {
  let maximo = 0;
  for (const m of mensajes) if (m.rol === "sibila") for (const c of m.texto.matchAll(/«CARTA:(\d{1,2})»/g)) maximo = Math.max(maximo, Number(c[1]));
  return maximo;
}


/**
 * Consulta privada con Sibila: chat cobrado por tiempo (15 o 30 minutos). Sibila abre la conversación y escribe como
 * una persona (pausas, varias burbujas). Sus marcas se vuelven interacción: «ELEGIR:n» muestra la baraja boca abajo
 * para que la persona toque sus cartas, «CARTA:n» la carta revelada, «FOTO:tema» el botón para subir la foto desde el
 * chat (mano, taza, velas…) y «PRODUCTO:clave» un botón a esa lectura.
 */
export function ChatConsulta({
  inicial,
  mensajesIniciales,
  primeraGratis,
  minutosGratis,
  guardados,
  sesiones,
  creditos,
  compras,
  productos,
}: {
  inicial: Consulta | null;
  mensajesIniciales: { rol: "persona" | "sibila"; texto: string }[];
  primeraGratis: boolean;
  minutosGratis: number;
  /** Segundos que guardó al terminar antes de tiempo en consultas anteriores. */
  guardados: number;
  sesiones: readonly Tarifa[];
  creditos: number;
  compras: boolean;
  productos: ProductoChat[];
}) {
  const { t } = useT();
  const tx = t.consulta;
  const [consulta, setConsulta] = useState<Consulta | null>(inicial);
  // La voz del chat empieza apagada (cuida los créditos de ElevenLabs); quien la active la conserva.
  const [voz, setVoz] = useState(false);
  const [suena, setSuena] = useState(false);
  const [nivelVoz, setNivelVoz] = useState(0);
  const medidor = useRef<AnalyserNode | null>(null);
  const vozActiva = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => mensajesIniciales.map((m, i) => ({ clave: `i${i}`, ...m, texto: sinEtiquetasVoz(normalizarMarcas(m.texto)) })));
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<"sin_creditos" | "fallo" | "espera" | "foto" | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  const [guardado, setGuardado] = useState(guardados);
  const [recienGuardado, setRecienGuardado] = useState(0);
  const consultaRef = useRef<Consulta | null>(inicial);
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const final = useRef<HTMLDivElement>(null);
  const selectorFoto = useRef<HTMLInputElement>(null);
  const abriendo = useRef(false);
  const porClave = new Map(productos.map((p) => [p.clave, p]));

  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, []);
  useEffect(() => {
    final.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes]);

  // Si cierra o deja la página con tiempo pagado, los minutos que quedan se guardan solos para otro día.
  useEffect(() => {
    consultaRef.current = consulta;
  }, [consulta]);
  useEffect(() => {
    const guardar = () => {
      const c = consultaRef.current;
      if (!c?.guardable || new Date(c.venceEn).getTime() - Date.now() < 30_000) return;
      navigator.sendBeacon?.(`/api/consulta/${c.id}/pausar`);
    };
    window.addEventListener("pagehide", guardar);
    return () => {
      window.removeEventListener("pagehide", guardar);
      guardar();
    };
  }, []);

  const restante = consulta ? new Date(consulta.venceEn).getTime() - ahora : 0;
  const activa = Boolean(consulta) && restante > 0;
  const usadas = cartasUsadas(mensajes);

  // Lo que pide el último mensaje de Sibila: escoger cartas o mandar una foto.
  const ultimaSibila = [...mensajes].reverse().find((m) => m.rol === "sibila" && m.estado !== "escribiendo");
  const ultimoEsSibila = mensajes.at(-1)?.rol === "sibila";
  const marcaElegir = ultimoEsSibila && ultimaSibila ? /«ELEGIR:(?:(runas|lenormand|baraja)-)?(\d)»/.exec(ultimaSibila.texto) : null;
  const pideElegir = Number(marcaElegir?.[2] ?? 0);
  const sistemaElegir: SistemaPiezas = (marcaElegir?.[1] as SistemaPiezas | undefined) ?? "tarot";
  const temaFoto = [...mensajes].reverse().map((m) => (m.rol === "sibila" ? /«FOTO:([a-z]+)»/.exec(m.texto)?.[1] : undefined)).find(Boolean) ?? null;
  // Al aparecer la baraja boca abajo se oye cómo Sibila baraja.
  useEffect(() => {
    if (pideElegir > 0) sonidos.barajar();
  }, [pideElegir]);
  useEffect(() => () => sonidos.ambiente(false), []);
  const pideFoto = Boolean(ultimoEsSibila && ultimaSibila && /«FOTO:[a-z]+»/.test(ultimaSibila.texto));

  /** Lee la respuesta que se transmite y la pinta en el mensaje de Sibila, después de una pausa natural. */
  async function leer(res: Response, clave: string, id: string) {
    const lector = res.body!.getReader();
    const decodificador = new TextDecoder();
    let acumulado = "";
    let terminado = false;
    const lectura = (async () => {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        acumulado += decodificador.decode(value, { stream: true });
      }
      terminado = true;
    })();
    // Como una persona en un chat: cada burbuja aparece cuando «termina de escribirla», con un tiempo que depende
    // de su largo; mientras escribe la siguiente se ven los puntitos. La voz arranca apenas está la respuesta.
    let mostradas = 0;
    let desde = Date.now();
    let hablo = false;
    for (;;) {
      const error = extraerError(acumulado);
      if (error) break;
      const partes = sinEtiquetasVoz(normalizarMarcas(limpiarMarcas(acumulado)))
        .split(/\n{2,}/)
        .map((b) => b.trim())
        .filter(Boolean);
      if (terminado && !hablo) {
        hablo = true;
        decir(id);
      }
      const listas = terminado ? partes.length : Math.max(0, partes.length - 1);
      if (mostradas < listas) {
        const tecleo = Math.max(mostradas === 0 ? PAUSA_LECTURA_MS : 500, Math.min(3200, 450 + partes[mostradas].length * 26));
        const falta = desde + tecleo - Date.now();
        if (falta > 0) {
          await new Promise((r) => setTimeout(r, Math.min(falta, 120)));
          continue;
        }
        if (/«CARTA:\d+»/.test(partes[mostradas])) sonidos.voltear();
        mostradas += 1;
        desde = Date.now();
        const texto = partes.slice(0, mostradas).join("\n\n");
        const ultima = terminado && mostradas === partes.length;
        setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, texto, estado: ultima ? undefined : "escribiendo", hora: ultima ? horaActual() : undefined } : m)));
        continue;
      }
      if (terminado) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    await lectura;
    const error = extraerError(acumulado);
    setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, estado: error ? "error" : undefined, hora: horaActual() } : m)));
  }

  /**
   * Sibila dice en voz alta su última respuesta. El audio se «desbloquea» con el toque de la persona (enviar, empezar),
   * porque los navegadores del celular no dejan sonar nada que no empiece con un gesto.
   */
  function desbloquearAudio() {
    const a = audio.current ?? (audio.current = new Audio());
    if (a.dataset.listo) return;
    a.dataset.listo = "1";
    a.src = SILENCIO;
    void a.play().catch(() => {});
    if (vozActiva.current) sonidos.ambiente(true);
    // Medidor del volumen de su voz, para que la boca se mueva cuando de verdad suena (y pare en las pausas).
    // Se crea con el toque de la persona; si el navegador no lo permite, la boca sigue el audio sin medirlo.
    try {
      const Contexto = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Contexto) return;
      const ctx = new Contexto();
      void ctx.resume();
      const fuente = ctx.createMediaElementSource(a);
      const analizador = ctx.createAnalyser();
      analizador.fftSize = 512;
      fuente.connect(analizador);
      analizador.connect(ctx.destination);
      medidor.current = analizador;
    } catch {
      medidor.current = null;
    }
  }

  // Mientras suena, lee el volumen unas 15 veces por segundo y se lo pasa al video.
  useEffect(() => {
    if (!suena) return;
    const analizador = medidor.current;
    if (!analizador) return;
    const datos = new Uint8Array(analizador.fftSize);
    const reloj = setInterval(() => {
      analizador.getByteTimeDomainData(datos);
      let suma = 0;
      for (const d of datos) suma += ((d - 128) / 128) ** 2;
      setNivelVoz(Math.min(1, Math.sqrt(suma / datos.length) * 4));
    }, 66);
    return () => {
      clearInterval(reloj);
      setNivelVoz(0);
    };
  }, [suena]);

  function decir(id: string) {
    if (!vozActiva.current) return;
    // El audio se transmite mientras ElevenLabs lo genera: empieza a sonar en cuanto llegan los primeros trozos.
    const a = audio.current ?? (audio.current = new Audio());
    a.onplaying = () => setSuena(true);
    a.onended = a.onpause = a.onerror = () => setSuena(false);
    a.src = `/api/consulta/${id}/escuchar?t=${Date.now()}`;
    void a.play().catch(() => setSuena(false));
  }

  function alternarVoz() {
    const nueva = !voz;
    setVoz(nueva);
    vozActiva.current = nueva;
    try {
      localStorage.setItem("arcana_consulta_voz", nueva ? "1" : "0");
    } catch {
      /* sin almacenamiento: solo esta visita */
    }
    if (nueva) desbloquearAudio();
    else audio.current?.pause();
    sonidos.ambiente(nueva);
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
      await leer(res, clave, id);
    } catch {
      setMensajes((v) => v.filter((m) => m.clave !== clave));
    }
  }

  useEffect(() => {
    // La preferencia de voz de la persona (si la activó antes, sigue activa).
    const espera = setTimeout(() => {
      try {
        if (localStorage.getItem("arcana_consulta_voz") === "1") {
          vozActiva.current = true;
          setVoz(true);
        }
      } catch {
        /* sin almacenamiento */
      }
    }, 0);
    return () => {
      clearTimeout(espera);
      audio.current?.pause();
    };
  }, []);

  useEffect(() => {
    // Una consulta abierta sin mensajes (recién pagada, o la página se recargó antes del saludo): Sibila saluda.
    if (!inicial || mensajesIniciales.length > 0 || new Date(inicial.venceEn).getTime() <= Date.now()) return;
    const espera = setTimeout(() => void abrir(inicial.id), 0);
    return () => clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function empezar(minutos: number, conGuardados = false) {
    desbloquearAudio();
    setOcupado(true);
    setAviso(null);
    setRecienGuardado(0);
    try {
      const res = await fetch("/api/consulta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ minutos, guardados: conGuardados }) });
      if (res.status === 402) return setAviso("sin_creditos");
      if (!res.ok) return setAviso("fallo");
      const d = (await res.json()) as { id: string; venceEn: string; gratis?: boolean; cartas: (CartaChat | null)[] };
      if (conGuardados) setGuardado(0);
      const nueva = consulta?.id !== d.id;
      if (nueva) setMensajes([]);
      const guardable = conGuardados || (!d.gratis && !sesiones.find((s) => s.minutos === minutos)?.preguntas);
      setConsulta({ id: d.id, venceEn: d.venceEn, cartas: d.cartas, guardable });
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

  /** Termina ahora y guarda los minutos que quedan para otro día. */
  async function terminarYGuardar() {
    if (!consulta) return;
    setOcupado(true);
    try {
      const res = await fetch(`/api/consulta/${consulta.id}/pausar`, { method: "POST" });
      if (!res.ok) return setAviso("fallo");
      const d = (await res.json()) as { guardados?: number };
      const total = d.guardados ?? 0;
      if (total > guardado) setRecienGuardado(total - guardado);
      setGuardado(total);
      setConsulta({ ...consulta, venceEn: new Date().toISOString() });
    } catch {
      setAviso("fallo");
    } finally {
      setOcupado(false);
    }
  }

  async function extender(minutos: number) {
    if (!consulta) return empezar(minutos);
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch(`/api/consulta/${consulta.id}/extender`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ minutos }) });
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

  /** Envía un mensaje (texto, cartas escogidas o foto) y transmite la respuesta de Sibila. */
  async function enviar(cuerpo: { mensaje?: string; elegidas?: number[]; sistema?: SistemaPiezas; foto?: { tema: string | null; base64: string } }, burbuja: Omit<Mensaje, "clave" | "rol">) {
    if (!consulta || !activa || ocupado) return;
    audio.current?.pause();
    desbloquearAudio();
    setOcupado(true);
    setAviso(null);
    const clave = `m${Date.now()}`;
    setMensajes((v) => [...v, { clave: `${clave}p`, rol: "persona", hora: horaActual(), ...burbuja }, { clave, rol: "sibila", texto: "", estado: "escribiendo" }]);
    try {
      const res = await fetch(`/api/consulta/${consulta.id}/mensaje`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      if (!res.ok || !res.body) {
        setMensajes((v) => v.filter((m) => m.clave !== clave && m.clave !== `${clave}p`));
        if (cuerpo.mensaje && !cuerpo.elegidas && !cuerpo.foto) setTexto(cuerpo.mensaje);
        if (res.status === 402) {
          // Se acabó el tiempo o la pregunta suelta: aparecen las opciones para seguir.
          setConsulta((c) => (c ? { ...c, venceEn: new Date(Date.now() - 1000).toISOString() } : c));
          return;
        }
        setAviso(res.status === 429 ? "espera" : cuerpo.foto ? "foto" : "fallo");
        return;
      }
      await leer(res, clave, consulta.id);
    } catch {
      setMensajes((v) => v.map((m) => (m.clave === clave ? { ...m, estado: "error" } : m)));
    } finally {
      setOcupado(false);
    }
  }

  function enviarTexto() {
    const mensaje = texto.trim();
    if (!mensaje) return;
    setTexto("");
    void enviar({ mensaje }, { texto: mensaje });
  }

  function enviarEleccion() {
    // Tarot: las cartas de la baraja de la consulta. Runas, Lenormand y baraja española: el servidor saca las piezas.
    const elegidas = sistemaElegir === "tarot" ? seleccion.map((i) => usadas + i + 1) : seleccion.map((_, i) => i + 1);
    setSeleccion([]);
    void enviar({ mensaje: tx.eleccion, elegidas, sistema: sistemaElegir }, { texto: tx.eleccion });
  }

  async function elegirFoto(archivo: File | undefined) {
    if (!archivo) return;
    try {
      const dataUrl = await reducirFoto(archivo);
      void enviar({ mensaje: tx.fotoEnviada, foto: { tema: temaFoto, base64: dataUrl.split(",")[1] } }, { texto: tx.fotoEnviada, foto: dataUrl });
    } catch {
      setAviso("foto");
    } finally {
      if (selectorFoto.current) selectorFoto.current.value = "";
    }
  }

  /** Los últimos mensajes de la persona antes de este (con sus fechas, hora o ciudad), igual que los usa el servidor. */
  function textoAntesDe(m: Mensaje) {
    const i = mensajes.findIndex((x) => x.clave === m.clave);
    return (i < 0 ? mensajes : mensajes.slice(0, i))
      .filter((x) => x.rol === "persona")
      .slice(-3)
      .map((x) => x.texto)
      .join("\n");
  }

  /** Texto de Sibila partido en burbujas, con sus marcas convertidas en cartas, botones y productos. */
  function burbujasSibila(m: Mensaje) {
    const bloques = m.texto.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    return bloques.map((bloque, n) => {
      const partes: React.ReactNode[] = [];
      let desde = 0;
      for (const c of bloque.matchAll(MARCA)) {
        const antes = bloque.slice(desde, c.index).trim();
        if (antes) partes.push(<p key={`t${desde}`} className="whitespace-pre-line">{antes}</p>);
        if (c[1] === "PRODUCTO") {
          // Mientras corre la consulta pagada, Sibila lee todo aquí: los botones a otras lecturas solo al final.
          const p = activa && restante > 90_000 ? undefined : porClave.get(c[2]);
          if (p) {
            partes.push(
              <Link key={`p${c.index}`} href={p.href} target="_blank" className="my-1 flex items-center justify-between gap-3 rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 font-display text-oro-suave hover:bg-oro/20">
                <span>
                  {p.nombre}
                  {p.costoTexto && <span className="ml-2 text-xs text-texto-suave">{p.costoTexto}</span>}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
              </Link>,
            );
          }
        } else if (c[1] === "RUNA" || c[1] === "LENORMAND" || c[1] === "ESPANOLA") {
          const imagen = imagenDeMarca(c[1], c[2]);
          if (imagen) {
            partes.push(
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`r${c.index}`} src={imagen} alt="" className={`my-1 animate-[aparecer_0.6s_ease-out] rounded-lg shadow-lg ${c[1] === "RUNA" ? "w-20" : "w-24 border border-oro/40"}`} />,
            );
          }
        } else if (c[1] === "GRAFICO") {
          // La carta, la revolución solar, el cielo de hoy o la sinastría: se calcula con lo que la persona dijo antes.
          partes.push(<GraficoConsulta key={`g${c.index}`} tipo={c[2]} texto={textoAntesDe(m)} />);
        } else if (c[1] === "CARTA") {
          const carta = consulta?.cartas[Number(c[2]) - 1];
          if (carta) {
            partes.push(
              <figure key={`c${c.index}`} className="my-1 flex animate-[aparecer_0.6s_ease-out] items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={carta.imagen} alt={carta.nombre} className={`w-24 rounded-lg border border-oro/40 shadow-lg ${carta.invertida ? "rotate-180" : ""}`} />
                <figcaption className="font-display text-lg text-oro-suave">
                  {carta.nombre}
                  {carta.invertida && <span className="block text-xs text-texto-suave">{tx.invertida}</span>}
                </figcaption>
              </figure>,
            );
          }
        }
        desde = (c.index ?? 0) + c[0].length;
      }
      // Mientras se escribe, una marca a medio llegar no se muestra.
      const resto = bloque.slice(desde).replace(/«[A-Z]*:?[a-z0-9-]*$/, "").trim();
      if (resto) partes.push(<p key="fin" className="whitespace-pre-line">{resto}</p>);
      if (!partes.length) return null;
      return (
        <div key={n} className="flex items-end gap-2">
          {n === 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={AVATAR} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="w-8 shrink-0" />
          )}
          <div className="max-w-[85%] space-y-2 rounded-2xl rounded-bl-sm border border-borde bg-superficie-2/70 px-4 py-2.5 text-[15px] leading-relaxed">{partes}</div>
        </div>
      );
    });
  }

  const escribiendo = (
    <div className="flex items-end gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={AVATAR} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
      <div className="flex gap-1 rounded-2xl rounded-bl-sm border border-borde bg-superficie-2/70 px-4 py-3" aria-label={tx.escribiendo}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-texto-suave" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  );

  // Las runas, Lenormand y la baraja española siempre ofrecen 12 piezas boca abajo; el tarot, las que quedan en la baraja.
  const libres = consulta ? (sistemaElegir === "tarot" ? Math.max(0, consulta.cartas.length - usadas) : 12) : 0;
  // Sibila «habla» en pantalla mientras escribe y mientras su respuesta va apareciendo.
  // Habla en pantalla solo cuando suena su voz (con su volumen real); mientras escribe, respira y parpadea.
  const nivelSibila = suena ? (medidor.current ? nivelVoz : 0.6) : 0;

  return (
    <section className="tarjeta flex min-h-[70vh] flex-col gap-4 border-violeta/30 p-3 sm:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-borde pb-3">
        <div className="flex items-center gap-3">
          <span className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={AVATAR} alt={tx.sibila} className="h-11 w-11 rounded-full object-cover" />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-superficie bg-exito" aria-hidden />
          </span>
          <div>
            <p className="font-display text-lg leading-tight">{tx.sibila}</p>
            <p className="text-xs text-exito">{mensajes.some((m) => m.estado === "escribiendo") ? tx.escribiendo : tx.enLinea}</p>
          </div>
        </div>
        {consulta && (
          <p className={`flex items-center gap-1.5 text-sm tabular-nums ${activa && restante < 60_000 ? "text-peligro" : "text-texto-suave"}`} role="timer">
            <Clock className="h-4 w-4" aria-hidden />
            {activa ? plantilla(tx.quedan, { t: formatoTiempo(restante) }) : tx.agotado}
          </p>
        )}
      </div>

      {/* Sibila se queda a la vista mientras la persona baja por el chat. */}
      <div className="sticky top-[4.25rem] z-10 -mx-3 bg-superficie/95 px-3 pb-2 pt-1 backdrop-blur sm:-mx-5 sm:px-5">
      <VideoSibila nivel={nivelSibila} etiqueta={tx.enVivoPrivado} alt={tx.sibila} className="mx-auto aspect-[16/9] max-h-[34vh] w-full max-w-md">
        <button
          type="button"
          onClick={alternarVoz}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-sm hover:bg-black/75"
          aria-pressed={voz}
        >
          {voz ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
          {voz ? tx.vozSilenciar : tx.vozEscuchar}
        </button>
      </VideoSibila>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {!consulta && burbujasSibila({ clave: "saludo", rol: "sibila", texto: tx.saludo })}
        {mensajes.map((m) =>
          m.rol === "persona" ? (
            <div key={m.clave} className="ml-auto max-w-[80%] space-y-1 rounded-2xl rounded-br-sm bg-violeta/25 px-4 py-2.5 text-[15px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.foto && <img src={m.foto} alt="" className="max-h-60 rounded-lg" />}
              {!m.foto && <p className="whitespace-pre-line">{m.texto}</p>}
              {m.hora && <p className="text-right text-[10px] text-texto-suave">{m.hora}</p>}
            </div>
          ) : m.estado === "escribiendo" && !m.texto ? (
            <div key={m.clave}>{escribiendo}</div>
          ) : m.estado === "error" ? (
            <p key={m.clave} className="pl-10 text-sm text-peligro">{tx.fallo}</p>
          ) : (
            <div key={m.clave} className="space-y-1.5">
              {burbujasSibila(m)}
              {m.estado === "escribiendo" && escribiendo}
              {m.hora && <p className="pl-10 text-[10px] text-texto-suave">{m.hora}</p>}
            </div>
          ),
        )}

        {activa && pideElegir > 0 && libres > 0 && !ocupado && (
          <div className="space-y-3 rounded-2xl border border-oro/30 bg-superficie-2/40 p-3">
            <p className="text-center text-sm text-oro-suave">{plantilla(tx.elegir, { n: Math.min(pideElegir, libres) })}</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {Array.from({ length: libres }, (_, i) => {
                const marcada = seleccion.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSeleccion((s) => (marcada ? s.filter((x) => x !== i) : s.length < Math.min(pideElegir, libres) ? [...s, i] : s))}
                    className={`transition ${marcada ? "-translate-y-2 drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]" : "hover:-translate-y-1"}`}
                    aria-pressed={marcada}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={dorsoDe(sistemaElegir, i)} alt="" className={`w-full rounded-md ${sistemaElegir === "runas" ? "" : "border"} ${marcada ? "border-oro" : "border-borde"}`} />
                  </button>
                );
              })}
            </div>
            <button type="button" className="boton boton-primario w-full" disabled={seleccion.length !== Math.min(pideElegir, libres)} onClick={enviarEleccion}>
              {tx.revelar}
            </button>
          </div>
        )}

        {activa && pideFoto && !ocupado && (
          <button type="button" className="boton boton-primario mx-auto flex" onClick={() => selectorFoto.current?.click()}>
            <Camera className="h-4 w-4" aria-hidden />
            {tx.subirFoto}
          </button>
        )}
        <div ref={final} />
      </div>

      <input ref={selectorFoto} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void elegirFoto(e.target.files?.[0])} />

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
          ) : aviso === "foto" ? (
            tx.fotoError
          ) : (
            tx.fallo
          )}
        </p>
      )}

      {activa ? (
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            enviarTexto();
          }}
        >
          <button type="button" className="boton boton-fantasma px-3" onClick={() => selectorFoto.current?.click()} disabled={ocupado} aria-label={tx.subirFoto}>
            <Camera className="h-5 w-5" aria-hidden />
          </button>
          <textarea
            className="campo flex-1"
            rows={1}
            maxLength={600}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={tx.placeholder}
            disabled={ocupado}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviarTexto();
              }
            }}
          />
          <BotonVoz valor={texto} onChange={(v) => setTexto(v.slice(0, 600))} disabled={ocupado} compacto />
          <button type="submit" className="boton boton-primario px-3" disabled={ocupado || !texto.trim()} aria-label={tx.enviar}>
            <Send className="h-5 w-5" aria-hidden />
          </button>
        </form>
      ) : null}
      {activa && consulta?.guardable && restante > 60_000 && (
        <button type="button" className="mx-auto block text-xs text-texto-suave underline hover:text-texto" onClick={terminarYGuardar} disabled={ocupado}>
          {tx.guardarMinutos}
        </button>
      )}
      {activa ? null : (
        <div className="space-y-3 text-center">
          {recienGuardado >= 60 && <p className="text-sm text-oro-suave">{plantilla(tx.seGuardaron, { m: Math.floor(recienGuardado / 60) })}</p>}
          {guardado >= 60 && (
            <div className="space-y-2 rounded-xl border border-oro/30 bg-oro/5 p-3">
              <p className="text-sm text-texto-suave">{plantilla(tx.guardados, { m: Math.floor(guardado / 60) })}</p>
              <button type="button" className="boton boton-primario" onClick={() => empezar(sesiones[0].minutos, true)} disabled={ocupado}>
                {plantilla(tx.seguirGuardados, { m: Math.floor(guardado / 60) })}
              </button>
            </div>
          )}
          {!consulta && primeraGratis ? (
            <>
              <p className="text-sm text-texto-suave">{plantilla(tx.gratis, { n: minutosGratis })}</p>
              <button type="button" className="boton boton-primario" onClick={() => empezar(sesiones[0].minutos)} disabled={ocupado}>
                {tx.empezarGratis}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-texto-suave">{consulta && !sesiones[0]?.preguntas ? tx.sumar : tx.elige}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {sesiones.map((s) => (
                  <button
                    key={s.minutos}
                    type="button"
                    className="boton boton-primario"
                    onClick={() => (consulta && !s.preguntas ? extender(s.minutos) : empezar(s.minutos))}
                    disabled={ocupado || (creditos < s.costo && !compras)}
                  >
                    {plantilla(s.preguntas ? tx.sesionPregunta : tx.sesion, { m: s.minutos, c: s.costo })}
                    <span className="text-xs opacity-75">≈ {s.precio}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      <p className="text-xs text-texto-suave">{tx.aviso}</p>
    </section>
  );
}
