"use client";

import { TEXTOS_ESCENARIO, type IdiomaEscenario } from "@/lib/en-vivo-escenario-textos";
import { MAZO } from "@/lib/tarot/deck";
import { nombreCarta } from "@/lib/juego/cartas-idiomas";
import { useCallback, useEffect, useRef, useState } from "react";
import { EscenaMesa } from "@/components/EscenaMesa";
import { Bell } from "lucide-react";
import { Marca } from "./Logo";
import { CieloEnVivo } from "./CieloEnVivo";
import { RostroSibila } from "./RostroSibila";
import { RetratoSibila } from "./RetratoSibila";
import { GraficoEnVivo } from "./GraficoEnVivo";
import type { GraficoVivo } from "@/lib/en-vivo-graficos";

interface Carta {
  id: string;
  nombre: string;
  posicion: string;
  /** Runas, Lenormand y baraja española traen su imagen; sin ella es una carta Rider. */
  imagen?: string;
}

type TipoLectura =
  | "tarot" | "aura" | "numerologia" | "horoscopo" | "chocolate" | "mano" | "carta" | "sinastria" | "huevo"
  | "pendulo" | "iching" | "runas" | "lenormand" | "baraja" | "chino";

interface Lectura {
  clase: "lectura";
  id: number;
  tipo: TipoLectura;
  origen?: string;
  autor: string;
  signo: string | null;
  pregunta: string;
  cartas: Carta[] | null;
  imagen: string | null;
  color: string | null;
  numero: number | null;
  etiquetaNumero: string | null;
  simbolo: string | null;
  grafico?: GraficoVivo | null;
  /** Péndulo: SÍ, NO, AÚN NO SE DEFINE o NO ES EL MOMENTO. */
  respuesta?: string | null;
  /** I Ching: las seis líneas de abajo hacia arriba (1 = yang). */
  lineas?: number[] | null;
  texto: string;
  audio: string | null;
}

type Frase = { texto: string; audio: string | null };
/** «La carta escondida»: el anuncio, las pistas, si alguien ya la encontró y la revelación. */
type Juego = { clase: "juego"; inicio: Frase; pistas: Frase[] };
type JuegoEstado = { clase: "juego-estado"; ganador: string | null };
type JuegoFin = { clase: "juego-fin"; texto: string; audio: string | null; carta: { id: string; nombre: string }; ganador: string | null };
type Respuesta =
  | Lectura
  | Juego
  | JuegoEstado
  | JuegoFin
  | { clase: "espera"; motivo?: string | null; version?: string }
  | { clase: "fin" }
  | { clase: "pausa" }
  | { clase: "ok" }
  | { clase: "puente" | "despedida"; texto: string; audio: string | null };
/** Segundos que el chat tiene para adivinar después de cada pista. */
const SEGUNDOS_POR_PISTA = 17;

/** Frases de espera de Sibila (FRASES_PUENTE en src/lib/en-vivo.ts). */
const FRASES_PUENTE = 15;
/** Frases de después de la despedida (frasesCierre en src/lib/en-vivo.ts). */
const FRASES_CIERRE = 5;
/** Cuántas vueltas sin preguntas antes de que Sibila haga un segmento «para todos». */
const VUELTAS_ANTES_DE_RELLENO = 3;

const COLOR_AURA: Record<string, string> = {
  violeta: "#8b6cf6",
  dorado: "#f1d99a",
  azul: "#4f8cf7",
  verde: "#43c59e",
  rosa: "#f28dc4",
  rojo: "#ef5b5b",
  naranja: "#f59e42",
  blanco: "#f4f1ff",
  índigo: "#5b4bd1",
  turquesa: "#38d6d0",
};

const ANCHO = 1920;
const ALTO = 1080;
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

function frasesDe(texto: string) {
  return texto.match(/[^.!?¿¡]+[.!?]+|[^.!?]+$/g)?.map((f) => f.trim()).filter(Boolean) ?? [texto];
}

/**
 * El péndulo del directo: se balancea mientras duda (AÚN NO SE DEFINE), se
 * calma y gira en el sentido del reloj (SÍ) o al revés (NO), o se queda
 * quieto (NO ES EL MOMENTO). La respuesta aparece en grande.
 */
/** La respuesta del péndulo en árabe, cuando la lectura va en árabe (el servidor la manda en español). */
const PENDULO_AR: Record<string, string> = { "SÍ": "نعم", NO: "لا", "AÚN NO SE DEFINE": "لم يُحسم بعد", "NO ES EL MOMENTO": "ليس الآن" };

function Pendulo({ respuesta, arabe = false }: { respuesta: string; arabe?: boolean }) {
  const mostrada = arabe ? PENDULO_AR[respuesta] ?? respuesta : respuesta;
  const duda = respuesta.startsWith("AÚN");
  const giro = respuesta === "SÍ" ? "vivo-orbita" : respuesta === "NO" ? "vivo-orbita-inversa" : null;
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-[330px] w-[340px] justify-center">
        <div className="absolute left-1/2 top-0 h-3 w-24 -translate-x-1/2 rounded-full bg-oro/60" />
        <div className={`flex h-[300px] w-[90px] flex-col items-center ${duda ? "vivo-pendulo" : "vivo-pendulo-calma"}`}>
          <div className="h-[232px] w-[3px] bg-gradient-to-b from-oro/30 to-oro-suave" />
          <div className="h-[54px] w-[54px] rotate-45 rounded-md border-2 border-oro-suave shadow-[0_0_40px_rgba(241,217,154,0.6)]" style={{ background: "linear-gradient(135deg, #f4f1ff, #8b6cf6 60%, #2a1a5e)" }} />
        </div>
        {giro && (
          <div className="aparecer absolute left-1/2 top-[196px] h-[124px] w-[124px] -translate-x-1/2" style={{ animationDelay: "2.6s" }}>
            <div className="h-full w-full rounded-full border-2 border-dashed border-oro/50" />
            <div className={`absolute inset-0 ${giro}`}>
              <span className="absolute left-1/2 top-[-9px] h-4 w-4 -translate-x-1/2 rounded-full bg-oro-suave shadow-[0_0_18px_rgba(241,217,154,0.9)]" />
            </div>
          </div>
        )}
      </div>
      <p className={`aparecer mt-8 text-center font-display text-oro-suave ${mostrada.length > 4 ? "text-[64px]" : "text-[130px]"} leading-none`} dir="auto" style={{ animationDelay: "3s" }}>
        {mostrada}
      </p>
    </div>
  );
}

/**
 * Escenario de «Sibila en vivo» (1920×1080) para transmitir con OBS: pide al
 * servidor la siguiente lectura mientras suena la actual, voltea las tres
 * cartas, reproduce la voz de Sibila con subtítulos y hace latir su símbolo con
 * el volumen. Sin preguntas, Sibila dice frases de invitación de vez en cuando.
 * A la hora de cierre se despide y queda la pantalla final (gracias y
 * suscríbete); si en el panel se corre la hora, vuelve a leer sola.
 */
/** Lo que el escenario principal publica para el espejo. */
type EventoEspejo =
  | { t: "lectura"; lectura: Lectura }
  | { t: "frase"; texto: string; audio: string | null; cierre: "abierto" | "despidiendo" | "fin" }
  | { t: "pausa"; on: boolean }
  | { t: "cierre"; estado: "abierto" | "despidiendo" | "fin" };

/** #rrggbb con transparencia. */
function conAlfa(hex: string, alfa: number) {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, alfa)).toFixed(2)})`;
}

/** Chispas que salen del borde del marco hacia afuera (la cámara tapa el centro). */
function ChispasMarco({ color, cantidad = 22 }: { color: string; cantidad?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: cantidad }, (_, i) => {
        // Un punto del perímetro (en %) y su dirección hacia afuera.
        const lado = i % 4;
        const t = ((i * 37) % 100) / 100;
        const [left, top, dx, dy] = lado === 0 ? [t * 100, 0, (t - 0.5) * 60, -70] : lado === 1 ? [100, t * 100, 70, (t - 0.5) * 60] : lado === 2 ? [t * 100, 100, (t - 0.5) * 60, 70] : [0, t * 100, -70, (t - 0.5) * 60];
        return (
          <span
            key={i}
            className="particula absolute"
            style={{ left: `${left}%`, top: `${top}%`, color, fontSize: 18 + (i % 3) * 10, animationDelay: `${(i % 5) * 0.06}s`, "--x": `${dx}px`, "--y": `${dy}px` } as React.CSSProperties}
          >
            {i % 2 ? "✦" : "★"}
          </span>
        );
      })}
    </div>
  );
}

/**
 * El marco donde LIVE Studio pone la cámara del presentador. Como la cámara tapa el centro, los efectos van en el
 * borde y por fuera: un halo que respira con la voz de Sibila, una luz que recorre el borde mientras lee, un
 * destello al empezar cada lectura, chispas al voltear cada carta y al ganar el juego, y el color del aura.
 */
function MarcoCamara({
  posicion,
  etiqueta,
  nivel,
  lectura,
  volteadas,
  ganador,
  pequeno = false,
  children,
  leePara = "Sibila lee para",
}: {
  leePara?: string;
  posicion: string;
  etiqueta: string;
  nivel: number;
  lectura: Lectura | null;
  volteadas: number;
  ganador: string | null;
  pequeno?: boolean;
  children: React.ReactNode;
}) {
  const color = lectura?.tipo === "aura" ? (COLOR_AURA[lectura.color ?? "violeta"] ?? "#8b6cf6") : "#f1d99a";
  return (
    <div className={`absolute ${posicion}`}>
      {/* Halo exterior: respira con la voz de Sibila. */}
      <div className="pointer-events-none absolute -inset-2 rounded-[22px]" style={{ boxShadow: `0 0 ${28 + nivel * 110}px ${conAlfa(color, 0.3 + nivel * 0.55)}`, transition: "box-shadow 90ms linear" }} />
      <div className="absolute inset-0 rounded-2xl border-2 bg-black/80 p-[6px]" style={{ borderColor: conAlfa(color, 0.8) }}>
        {/* Debajo de la cámara: la mesa de Sibila. Si el presentador oculta su cámara, se ve esta escena. */}
        <div className={`relative h-full w-full overflow-hidden rounded-xl bg-[#0b0716] ${pequeno ? "text-sm" : "text-xl"}`}>{children}</div>
      </div>
      {/* Luz que recorre el borde mientras Sibila lee. */}
      {lectura && <div className="marco-luz pointer-events-none absolute -inset-[5px] rounded-[20px]" style={{ "--marco-color": color } as React.CSSProperties} />}
      {/* Destello al empezar cada lectura. */}
      {lectura && <div key={`destello-${lectura.id}`} className="marco-destello pointer-events-none absolute -inset-3 rounded-[26px] border-4" style={{ borderColor: color }} />}
      {/* Chispas al voltear cada carta y al ganar «La carta escondida». */}
      {lectura && volteadas > 0 && <ChispasMarco key={`chispas-${lectura.id}-${volteadas}`} color={color} cantidad={pequeno ? 12 : 22} />}
      {ganador && <ChispasMarco key={`gana-${ganador}`} color="#f1d99a" cantidad={pequeno ? 16 : 36} />}
      {/* Estrellas en las esquinas. */}
      {!pequeno &&
        (["-left-4 -top-4", "-right-4 -top-4", "-bottom-4 -left-4", "-bottom-4 -right-4"] as const).map((pos, i) => (
          <span key={pos} className={`pointer-events-none absolute ${pos} vivo-girar text-3xl`} style={{ color, animationDuration: `${14 + i * 3}s`, textShadow: `0 0 14px ${conAlfa(color, 0.9)}` }} aria-hidden>
            ✦
          </span>
        ))}
      <div className="absolute -top-4 left-4 flex items-center gap-2 rounded-full border border-oro/60 bg-[#160d33] px-3 py-0.5 text-sm uppercase tracking-[0.2em] text-oro-suave">
        <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> {etiqueta}
      </div>
      {lectura && !pequeno && (
        <div key={`para-${lectura.id}`} className="aparecer absolute -top-5 right-6 max-w-[60%] truncate rounded-full border px-4 py-1 text-xl text-texto" style={{ borderColor: conAlfa(color, 0.8), background: "rgba(22,13,51,0.95)", boxShadow: `0 0 18px ${conAlfa(color, 0.5)}` }}>
          ✦ {leePara} <span className="text-oro-suave">{lectura.autor}</span>
        </div>
      )}
    </div>
  );
}

export function EscenarioEnVivo({
  clave,
  qr,
  retrato,
  video = null,
  vertical = false,
  camaraGrande = false,
  camaraCompleta = false,
  espejo = false,
  soloPreguntas = false,
  vozPresentador = false,
  musica = 0,
  idioma = "es",
}: {
  clave: string;
  qr: string;
  retrato: string | null;
  video?: string | null;
  vertical?: boolean;
  camaraGrande?: boolean;
  /** Vertical con la cámara del presentador en la mitad de arriba (960×820) y la lectura de Sibila, compacta, debajo. */
  camaraCompleta?: boolean;
  espejo?: boolean;
  /** TikTok: Sibila solo habla cuando hay una pregunta (sin frases de espera, segmentos «para todos» ni juego automático). */
  soloPreguntas?: boolean;
  /**
   * Sibila escribe y no suena: el presentador lee en voz alta (desde /en-vivo/apuntador) lo que ella escribe. TikTok
   * restringe los LIVE con audio reproducido («contenido pregrabado o copiado») aunque haya una persona en cámara.
   */
  vozPresentador?: boolean;
  /** Volumen (0 a 1) de la música de Arcana de fondo; 0 la apaga. Baja sola mientras hay una lectura. */
  musica?: number;
  /** Idioma de lo fijo en pantalla y de lo que Sibila dice por su cuenta (&idioma=ar: el vivo en árabe de Instagram). */
  idioma?: IdiomaEscenario;
}) {
  const tx = TEXTOS_ESCENARIO[idioma];
  const xl = vertical && camaraCompleta;
  // Vertical (1080×1920) para TikTok: Sibila arriba, la lectura en el medio y abajo, donde TikTok pone
  // los comentarios, solo lo secundario. Misma lógica (voz, fila, oráculos, relleno, cierre).
  const W = vertical ? 1080 : ANCHO;
  const H = vertical ? 1920 : ALTO;
  const [escala, setEscala] = useState(1);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [volteadas, setVolteadas] = useState(0);
  const [subtitulo, setSubtitulo] = useState("");
  const [nivel, setNivel] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [aviso, setAviso] = useState("");
  /** Hay gente en la fila pero no sale lectura: el motivo que manda el servidor (tope del día, error…). */
  const [motivo, setMotivo] = useState<string | null>(null);
  const [sinVoz, setSinVoz] = useState(false);
  const [pausa, setPausa] = useState(false);
  const [cierre, setCierre] = useState<"abierto" | "despidiendo" | "fin">("abierto");
  const [instruccion, setInstruccion] = useState(0);
  const [juego, setJuego] = useState<{ pistas: string[]; carta: { id: string; nombre: string } | null; ganador: string | null } | null>(null);
  const contexto = useRef<AudioContext | null>(null);
  const desbloquear = useRef<(() => void) | null>(null);

  // Música de Arcana (original): alterna «Mira tu cielo», la canción de Sibila en el idioma del vivo, con la pista
  // instrumental. Durante una lectura baja para que se entienda la voz (la canción, que tiene voz, baja más).
  const musicaRef = useRef<HTMLAudioElement | null>(null);
  const [suenaCancion, setSuenaCancion] = useState(true);
  const bajarMusica = Boolean(lectura || subtitulo) || cierre === "fin";
  useEffect(() => {
    if (!musica) return;
    const pistas = [`/marca/musica/mira-tu-cielo-${idioma}.mp3`, "/marca/musica/arcana-escenario.mp3"];
    let n = 0;
    const pista = new Audio(pistas[0]);
    pista.volume = 0;
    musicaRef.current = pista;
    const siguiente = () => {
      n = (n + 1) % pistas.length;
      pista.src = pistas[n];
      setSuenaCancion(n === 0);
      void pista.play().catch(() => null);
    };
    pista.addEventListener("ended", siguiente);
    // Si el navegador no deja sonar sin un clic, se reintenta con cualquier toque y cada pocos segundos.
    const intentar = () => {
      if (pista.paused) void pista.play().catch(() => null);
    };
    intentar();
    const id = setInterval(intentar, 5000);
    window.addEventListener("pointerdown", intentar);
    window.addEventListener("keydown", intentar);
    return () => {
      clearInterval(id);
      window.removeEventListener("pointerdown", intentar);
      window.removeEventListener("keydown", intentar);
      pista.removeEventListener("ended", siguiente);
      pista.pause();
      musicaRef.current = null;
    };
  }, [musica, idioma]);
  useEffect(() => {
    const pista = musicaRef.current;
    if (!pista || !musica) return;
    const meta = Math.min(1, musica * (bajarMusica ? (cierre === "fin" ? 0.3 : suenaCancion ? 0.15 : 0.4) : 1));
    // Cambio de volumen suave (unos 2 segundos).
    const id = setInterval(() => {
      const paso = (meta - pista.volume) * 0.15;
      if (Math.abs(meta - pista.volume) < 0.005) {
        pista.volume = meta;
        clearInterval(id);
      } else pista.volume = Math.min(1, Math.max(0, pista.volume + paso));
    }, 100);
    return () => clearInterval(id);
  }, [musica, bajarMusica, cierre, suenaCancion]);

  useEffect(() => {
    const id = setInterval(() => setInstruccion((n) => (n + 1) % tx.instrucciones.length), 7000);
    return () => clearInterval(id);
  }, [tx.instrucciones.length]);

  useEffect(() => {
    const ajustar = () => setEscala(Math.min(window.innerWidth / W, window.innerHeight / H));
    ajustar();
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, [W, H]);

  const pedir = useCallback(
    async (modo: "lectura" | "puente" | "relleno" | "cierre" | "estado" | "juego-estado" | "juego-fin", i = 0): Promise<Respuesta | null> => {
      try {
        // En vertical (TikTok) Sibila no nombra páginas, códigos ni otras redes: TikTok restringe los LIVE que sacan gente de la app.
        // &red=facebook en la dirección del escenario: directo solo por Facebook (no espera a YouTube ni a Instagram).
        const red = new URLSearchParams(window.location.search).get("red") === "facebook" ? "&red=facebook" : "";
        const res = await fetch(`/api/en-vivo/siguiente?modo=${modo}&i=${i}${vertical ? "&tiktok=1" : ""}${idioma === "ar" ? "&idioma=ar" : ""}${red}&clave=${encodeURIComponent(clave)}`, { cache: "no-store" });
        if (res.status === 401) {
          setAviso("Clave del escenario inválida: copia otra vez la dirección desde /admin/en-vivo.");
          return null;
        }
        return res.ok ? ((await res.json()) as Respuesta) : null;
      } catch {
        return null;
      }
    },
    [clave, vertical, idioma],
  );

  // El principal publica cada paso para el espejo (sin esperar: si falla, el principal sigue igual).
  const pausaPublicada = useRef(false);
  const emitir = useCallback(
    (e: EventoEspejo) => {
      if (espejo) return;
      if (e.t === "pausa") {
        if (pausaPublicada.current === e.on) return;
        pausaPublicada.current = e.on;
      }
      fetch(`/api/en-vivo/espejo?clave=${encodeURIComponent(clave)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e), keepalive: false }).catch(() => null);
    },
    [clave, espejo],
  );

  /** Reproduce la voz (o simula su duración si no hay) con subtítulos y el latido del símbolo. */
  const hablar = useCallback(async (texto: string, audio: string | null) => {
    const frases = frasesDe(texto);
    const total = frases.reduce((s, f) => s + f.length, 0) || 1;
    const fraseEn = (progreso: number) => {
      let acumulado = 0;
      for (const f of frases) {
        acumulado += f.length;
        if (acumulado / total >= progreso) return f;
      }
      return frases[frases.length - 1];
    };
    setSubtitulo(frases[0]);
    if (!audio || vozPresentador) {
      // Sin voz: el tiempo de leerlo. Si lo lee el presentador en voz alta, más despacio y con un respiro al final.
      const palabras = texto.split(/\s+/).length;
      const duracion = vozPresentador ? Math.max(6000, (palabras / 2.1) * 1000 + 2500) : Math.max(4000, (palabras / 2.6) * 1000);
      const inicio = Date.now();
      while (Date.now() - inicio < duracion) {
        setSubtitulo(fraseEn((Date.now() - inicio) / duracion));
        setNivel(0.3 + Math.random() * 0.4);
        await esperar(150);
      }
      setNivel(0);
      return;
    }
    const elemento = new Audio(`data:audio/mpeg;base64,${audio}`);
    let analizador: AnalyserNode | null = null;
    try {
      // El medidor (para mover el círculo de Sibila) solo se usa si el AudioContext ya puede sonar. Si está suspendido
      // (LIVE Studio y otras ventanas donde no se puede hacer clic), el audio va directo al elemento: así suena igual,
      // porque conectarlo a un contexto suspendido lo dejaría mudo.
      contexto.current ??= new AudioContext();
      if (contexto.current.state === "suspended") await contexto.current.resume().catch(() => null);
      if (contexto.current.state === "running") {
        const fuente = contexto.current.createMediaElementSource(elemento);
        analizador = contexto.current.createAnalyser();
        analizador.fftSize = 256;
        fuente.connect(analizador);
        analizador.connect(contexto.current.destination);
      }
    } catch {
      analizador = null;
    }
    const datos = new Uint8Array(128);
    let marco = 0;
    const latir = () => {
      if (analizador) {
        analizador.getByteFrequencyData(datos);
        setNivel(Math.min(1, datos.reduce((s, v) => s + v, 0) / datos.length / 90));
      } else setNivel(0.3 + Math.random() * 0.4);
      if (elemento.duration) setSubtitulo(fraseEn(elemento.currentTime / elemento.duration));
      marco = requestAnimationFrame(latir);
    };
    await new Promise<void>((listo) => {
      elemento.onended = () => listo();
      elemento.onerror = () => listo();
      elemento.play().then(
        () => {
          marco = requestAnimationFrame(latir);
        },
        async () => {
          // El navegador bloqueó el sonido: se espera un clic un rato (en OBS no pasa); si no llega, se sigue sin voz.
          setBloqueado(true);
          const tocado = await Promise.race([new Promise<boolean>((r) => (desbloquear.current = () => r(true))), esperar(8000).then(() => false)]);
          setBloqueado(false);
          if (!tocado) {
            desbloquear.current = null;
            setSinVoz(true);
            await esperar(Math.max(4000, (texto.split(/\s+/).length / 2.6) * 1000));
            listo();
            return;
          }
          await contexto.current?.resume();
          elemento.play().then(() => (marco = requestAnimationFrame(latir)), () => listo());
        },
      );
    });
    cancelAnimationFrame(marco);
    setNivel(0);
  }, [vozPresentador]);

  // Espejo: no toma consultas; repite lo que publica el escenario principal (mismo contenido, otro formato).
  useEffect(() => {
    if (!espejo) return;
    let activo = true;
    (async () => {
      let visto = -1;
      let primero = true;
      while (activo) {
        let r: { seq: number; evento?: EventoEspejo | null; error?: string } | null = null;
        try {
          const res = await fetch(`/api/en-vivo/espejo?desde=${visto}&clave=${encodeURIComponent(clave)}`, { cache: "no-store" });
          if (res.status === 401) {
            setAviso("Clave del escenario inválida: copia otra vez la dirección desde /admin/en-vivo.");
            return;
          }
          r = res.ok ? await res.json() : null;
        } catch {
          r = null;
        }
        if (!activo) break;
        if (r?.error === "migracion") setAviso("Espejo: falta aplicar la migración 0051 en Supabase.");
        if (r && r.seq > visto) {
          visto = r.seq;
          const e = r.evento;
          // Al abrir el espejo no se repite lo último que ya pasó (solo se toma el estado de pausa y cierre).
          if (e && primero) {
            if (e.t === "pausa") setPausa(e.on);
            if (e.t === "cierre") setCierre(e.estado);
          } else if (e?.t === "pausa") setPausa(e.on);
          else if (e?.t === "cierre") setCierre(e.estado);
          else if (e?.t === "frase") {
            setPausa(false);
            setCierre(e.cierre);
            setLectura(null);
            setSinVoz(!e.audio);
            await hablar(e.texto, e.audio);
            setSubtitulo("");
          } else if (e?.t === "lectura") {
            setPausa(false);
            setCierre("abierto");
            setSinVoz(!e.lectura.audio);
            setLectura(e.lectura);
            setVolteadas(0);
            setSubtitulo("");
            for (let n = 1; n <= (e.lectura.cartas ? 3 : 1); n++) {
              await esperar(900);
              setVolteadas(n);
            }
            await esperar(600);
            await hablar(e.lectura.texto, e.lectura.audio);
          }
        }
        primero = false;
        await esperar(700);
      }
    })();
    return () => {
      activo = false;
    };
  }, [espejo, clave, hablar]);

  useEffect(() => {
    if (espejo) return;
    let activo = true;
    const puentes = new Map<number, { texto: string; audio: string | null }>();
    (async () => {
      let siguiente: Promise<Respuesta | null> | null = null;
      let quietos = 0;
      let puente = 0;
      let despedida = false;
      let vueltaCierre = 0;
      const cierres = new Map<number, { texto: string; audio: string | null }>();
      // Después de la despedida Sibila sigue invitando (carta del día, grupo, redes) mientras la transmisión siga al aire.
      const decirCierre = async () => {
        const i = vueltaCierre++ % FRASES_CIERRE;
        let frase = cierres.get(i) ?? null;
        if (!frase) {
          const r2 = await pedir("cierre", i);
          if (r2?.clase === "puente") frase = { texto: r2.texto, audio: r2.audio };
        }
        if (!frase || !activo) return;
        cierres.set(i, frase);
        setSinVoz(!frase.audio);
        emitir({ t: "frase", texto: frase.texto, audio: frase.audio, cierre: "fin" });
        await hablar(frase.texto, frase.audio);
        setSubtitulo("");
      };
      // Una frase de espera de Sibila (la voz se guarda: solo se pide la primera vez).
      const decirPuente = async () => {
        const i = puente++ % FRASES_PUENTE;
        let frase = puentes.get(i) ?? null;
        if (!frase) {
          const r2 = await pedir("puente", i);
          if (r2?.clase === "puente") frase = { texto: r2.texto, audio: r2.audio };
        }
        if (!frase || !activo) return;
        puentes.set(i, frase);
        setSinVoz(!frase.audio && !vozPresentador);
        setLectura(null);
        emitir({ t: "frase", texto: frase.texto, audio: frase.audio, cierre: "abierto" });
        await hablar(frase.texto, frase.audio);
        setSubtitulo("");
      };
      const PENDIENTE = Symbol("pendiente");
      while (activo) {
        // Tras unas vueltas sin preguntas se pide un segmento «para todos» (el servidor lo hace solo si nadie espera).
        // También en TikTok (soloPreguntas): sin preguntas, una lectura «para todos» cada pocos minutos (el servidor marca el ritmo).
        const peticion = siguiente ?? pedir(quietos >= VUELTAS_ANTES_DE_RELLENO ? "relleno" : "lectura");
        siguiente = null;
        // Mientras Sibila prepara una lectura (Claude y la voz tardan unos segundos), no se queda callada.
        const pronto = await Promise.race([peticion, esperar(3500).then(() => PENDIENTE)]);
        let r: Respuesta | null;
        if (typeof pronto === "symbol") {
          if (!despedida && !soloPreguntas) await decirPuente();
          r = await peticion;
        } else r = pronto;
        if (!activo) break;
        // La despedida suena una sola vez aunque el servidor la repita (sin la migración 0039 no queda marcada).
        if (r?.clase === "despedida" || (r?.clase === "fin" && despedida)) {
          if (!despedida && r.clase === "despedida") {
            despedida = true;
            setSinVoz(!r.audio);
            setLectura(null);
            setCierre("despidiendo");
            emitir({ t: "frase", texto: r.texto, audio: r.audio, cierre: "despidiendo" });
            await hablar(r.texto, r.audio);
            setSubtitulo("");
          }
          setCierre("fin");
          emitir({ t: "cierre", estado: "fin" });
          await esperar(4000);
          if (!soloPreguntas) await decirCierre();
          await esperar(6000);
          continue;
        }
        if (r?.clase === "fin") {
          // Recargado después de la despedida: si en el panel se corre la hora de cierre, vuelve a leer (ver abajo).
          despedida = true;
          setCierre("fin");
          if (!soloPreguntas) await decirCierre();
          await esperar(6000);
          continue;
        }
        if (r) {
          // Se corrió la hora de cierre en el panel: Sibila sigue leyendo (y la pantalla de despedida se quita siempre
          // que llega cualquier otra respuesta, para que nunca tape una lectura).
          if (despedida) {
            despedida = false;
            emitir({ t: "cierre", estado: "abierto" });
          }
          setCierre("abierto");
        }
        if (r?.clase === "pausa") {
          // Habla el presentador: silencio, sin frases de espera.
          setPausa(true);
          emitir({ t: "pausa", on: true });
          await esperar(1500);
          continue;
        }
        setPausa(false);
        emitir({ t: "pausa", on: false });
        if (r?.clase === "juego") {
          // «La carta escondida»: el anuncio, una pista a la vez y, entre pistas, se revisa el chat.
          quietos = 0;
          setLectura(null);
          setSinVoz(!r.inicio.audio);
          setJuego({ pistas: [r.inicio.texto.replace(/^.*Primera pista:\s*/, "Primera pista: ")], carta: null, ganador: null });
          emitir({ t: "frase", texto: r.inicio.texto, audio: r.inicio.audio, cierre: "abierto" });
          await hablar(r.inicio.texto, r.inicio.audio);
          setSubtitulo("");
          let ganador: string | null = null;
          for (let k = 0; k <= r.pistas.length && activo && !ganador; k++) {
            if (k > 0) {
              const pista = r.pistas[k - 1];
              setJuego((j) => j && { ...j, pistas: [...j.pistas, pista.texto] });
              emitir({ t: "frase", texto: pista.texto, audio: pista.audio, cierre: "abierto" });
              await hablar(pista.texto, pista.audio);
              setSubtitulo("");
            }
            const hasta = Date.now() + SEGUNDOS_POR_PISTA * 1000;
            while (activo && Date.now() < hasta) {
              const e = await pedir("juego-estado");
              if (e?.clase === "juego-estado" && e.ganador) {
                ganador = e.ganador;
                break;
              }
              await esperar(2500);
            }
          }
          const fin = await pedir("juego-fin");
          if (fin?.clase === "juego-fin") {
            setJuego((j) => j && { ...j, carta: fin.carta, ganador: fin.ganador });
            emitir({ t: "frase", texto: fin.texto, audio: fin.audio, cierre: "abierto" });
            await hablar(fin.texto, fin.audio);
            setSubtitulo("");
            await esperar(5000);
          }
          setJuego(null);
          continue;
        }
        setMotivo(r?.clase === "espera" ? (r.motivo ?? null) : null);
        // Hay un despliegue nuevo y no se está leyendo nada: recargar (como mucho una vez cada 10 minutos).
        if (r?.clase === "espera" && r.version && process.env.NEXT_PUBLIC_VERSION_APP && r.version !== process.env.NEXT_PUBLIC_VERSION_APP) {
          let ultima = 0;
          try {
            ultima = Number(sessionStorage.getItem("escenario-recarga") ?? 0);
          } catch {}
          if (Date.now() - ultima > 600_000) {
            try {
              sessionStorage.setItem("escenario-recarga", String(Date.now()));
            } catch {}
            window.location.reload();
            return;
          }
        }
        if (r?.clase === "lectura") {
          quietos = 0;
          setSinVoz(!r.audio && !vozPresentador);
          setLectura(r);
          emitir({ t: "lectura", lectura: r });
          setVolteadas(0);
          setSubtitulo("");
          for (let n = 1; n <= (r.cartas ? 3 : 1); n++) {
            await esperar(900);
            setVolteadas(n);
          }
          await esperar(600);
          siguiente = pedir("lectura");
          await hablar(r.texto, r.audio);
          await esperar(2500);
          // Si el presentador pidió pausa durante la lectura, la siguiente (ya pedida) espera a que termine.
          while (activo) {
            const e = await pedir("estado");
            if (e?.clase !== "pausa") break;
            setPausa(true);
            emitir({ t: "pausa", on: true });
            await esperar(1500);
          }
          setPausa(false);
          continue;
        }
        quietos++;
        if (soloPreguntas) {
          // TikTok: sin preguntas, Sibila espera en silencio (habla quien presenta).
          setLectura(null);
          setSubtitulo("");
          await esperar(3000);
          continue;
        }
        // Sin preguntas: Sibila sigue hablando, con una pausa corta entre frase y frase.
        await decirPuente();
        await esperar(quietos > 24 ? 6000 : 3000);
      }
    })();
    return () => {
      activo = false;
    };
  }, [pedir, hablar, emitir, espejo, soloPreguntas, vozPresentador]);

  const tipo = lectura?.tipo ?? "tarot";
  // Sobre la pintura, todo lo que se lee va en el tercio derecho (la zona oscura).
  const escena = retrato !== null;
  // Zona de la lectura: el tercio derecho en horizontal; todo el ancho en vertical.
  const derecha = xl ? "left-[90px] right-[90px]" : vertical ? "left-[110px] right-[110px]" : escena ? "left-[1190px] right-[56px]" : "left-[700px] right-16";
  // Tamaños: en vertical se usan los de la escena (más compactos).
  const compacto = escena || vertical;
  const cartas = lectura?.cartas ?? [
    { id: "", nombre: "", posicion: "Lo que te rodea" },
    { id: "", nombre: "", posicion: "Lo que se mueve" },
    { id: "", nombre: "", posicion: "Tu consejo" },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden bg-[#07040f]"
      onClick={() => {
        contexto.current?.resume().catch(() => null);
        desbloquear.current?.();
        desbloquear.current = null;
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 overflow-hidden text-texto"
        style={{
          width: W,
          height: H,
          transform: `translate(-50%, -50%) scale(${escala})`,
          background: "linear-gradient(180deg, #160d33 0%, #0b0716 75%)",
        }}
      >
        {xl ? (
          <>
            {/* Cámara completa: el presentador ocupa la mitad de arriba (960×820) y se ve que hay una persona en vivo;
                Sibila lee desde un círculo abajo, con sus subtítulos, y las cartas van compactas entre los dos. */}
            <CieloEnVivo ancho={W} alto={H} centro={{ x: 540, y: 1400 }} nivel={nivel} modo="cielo" />
            <MarcoCamara leePara={tx.leePara} posicion="left-[60px] right-[60px] top-[110px] h-[820px]" etiqueta="En vivo · mi mesa" nivel={nivel} lectura={cierre === "abierto" ? lectura : null} volteadas={volteadas} ganador={juego?.ganador ?? null}>
              <EscenaMesa pista="Aquí va tu cámara: ponla encima y ajústala a este marco (960 × 820)" />
            </MarcoCamara>
            <div className="absolute left-[60px] top-[1395px] z-10 h-[150px] w-[150px] overflow-hidden rounded-full border-4 border-oro/70 bg-[#160d33]" style={{ boxShadow: "0 0 30px rgba(241,217,154,0.35)" }}>
              {escena ? (
                <div className="absolute" style={{ left: -127, top: -45, width: 400, height: 400 }}>
                  <RetratoSibila nivel={nivel} version={retrato ?? ""} video={video} toma="almanaque" />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <RostroSibila tamano={130} nivel={nivel} />
                </div>
              )}
            </div>
          </>
        ) : vertical && camaraGrande ? (
          <>
            {/* Cámara grande: TikTok marca como «contenido pregrabado» un LIVE donde la persona ocupa un rincón. Aquí la
                cámara del presentador es lo principal (arriba, 860×484) y Sibila habla desde un círculo junto a sus subtítulos. */}
            <CieloEnVivo ancho={W} alto={H} centro={{ x: 540, y: 1330 }} nivel={nivel} modo="cielo" />
            <MarcoCamara leePara={tx.leePara} posicion="left-[110px] right-[110px] top-[118px] h-[484px]" etiqueta="En vivo · mi mesa" nivel={nivel} lectura={cierre === "abierto" ? lectura : null} volteadas={volteadas} ganador={juego?.ganador ?? null}>
              <EscenaMesa pista="Aquí va tu cámara: ponla encima, del mismo tamaño" />
            </MarcoCamara>
            <div className="absolute left-[96px] top-[1262px] z-10 h-[150px] w-[150px] overflow-hidden rounded-full border-4 border-oro/70 bg-[#160d33]" style={{ boxShadow: "0 0 30px rgba(241,217,154,0.35)" }}>
              {escena ? (
                <div className="absolute" style={{ left: -127, top: -45, width: 400, height: 400 }}>
                  <RetratoSibila nivel={nivel} version={retrato ?? ""} video={video} toma="almanaque" />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <RostroSibila tamano={130} nivel={nivel} />
                </div>
              )}
            </div>
          </>
        ) : vertical ? (
          <>
            {/* Estrellas de fondo y Sibila en una ventana arriba (la pintura, recortada a su rostro y su pecho) */}
            <CieloEnVivo ancho={W} alto={H} centro={{ x: 540, y: 400 }} nivel={nivel} modo="cielo" />
            <div className="absolute left-0 right-0 top-[110px] h-[520px] overflow-hidden border-y-2 border-oro/40" style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
              {escena ? (
                <div className="absolute" style={{ left: 0, top: -60, width: 1080, height: 1080 }}>
                  <RetratoSibila nivel={nivel} version={retrato ?? ""} video={video} toma="almanaque" />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center" style={{ background: "radial-gradient(circle, rgba(139,108,246,0.45), rgba(11,7,22,0.9) 70%)" }}>
                  <div className="vivo-flotar">
                    <RostroSibila tamano={420} nivel={nivel} />
                  </div>
                </div>
              )}
            </div>
            {/* Todo lo importante queda entre x 110 y 970: en celulares altos (19,5:9) TikTok recorta ~96 px por lado. */}
            {/* La mesa en vivo: recuadro (16:9) donde LIVE Studio pone, encima, la cámara de las manos, la vela y la baraja.
                TikTok castiga como «pregrabado» un LIVE sin nada en tiempo real; así se ve que hay alguien, sin mostrar la cara. */}
            <MarcoCamara leePara={tx.leePara} posicion="right-[110px] top-[400px] h-[214px] w-[380px]" etiqueta={tx.miMesa} nivel={nivel} lectura={cierre === "abierto" ? lectura : null} volteadas={volteadas} ganador={juego?.ganador ?? null} pequeno>
              <EscenaMesa pista="Aquí va la cámara de la mesa" />
            </MarcoCamara>
          </>
        ) : (
          <>
            {/* Sibila con el almanaque (toma cuadrada) a la izquierda; a la derecha, el cielo para la lectura. */}
            {escena && (
              <div className="absolute left-0 top-0" style={{ width: ALTO, height: ALTO }}>
                <RetratoSibila nivel={nivel} version={retrato ?? ""} video={video} toma="almanaque" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-[320px]" style={{ background: "linear-gradient(90deg, rgba(11,7,22,0) 0%, #0b0716 100%)" }} />
              </div>
            )}
            <CieloEnVivo ancho={ANCHO} alto={ALTO} centro={escena ? { x: 540, y: 810 } : { x: 64 + 280, y: 180 + 165 }} nivel={nivel} modo={escena ? "escena" : "cielo"} />
          </>
        )}
        {/* Encabezado */}
        {vertical ? (
          <div className="absolute left-[110px] right-[110px] top-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Marca tamano={52} />
              <div>
                <p className="font-display text-4xl leading-none text-oro-suave">Arcana</p>
                <p className="text-base uppercase tracking-[0.3em] text-violeta-suave">{tx.sibilaEnVivo}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-red-400/50 bg-red-500/15 px-5 py-2 text-xl font-semibold text-red-200">
              <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" /> {tx.enVivo}
            </div>
          </div>
        ) : (
        <div className="absolute left-16 right-16 top-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Marca tamano={64} />
            <div>
              <p className="font-display text-5xl text-oro-suave">Arcana</p>
              <p className="text-xl uppercase tracking-[0.35em] text-violeta-suave">{tx.sibilaEnVivo}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 rounded-full border border-oro/50 bg-black/45 px-6 py-3 text-2xl text-oro-suave">
              <Bell className="h-6 w-6 vivo-campana" aria-hidden /> Suscríbete y activa la campanita
            </div>
            <div className="flex items-center gap-3 rounded-full border border-red-400/50 bg-red-500/15 px-6 py-3 text-2xl font-semibold text-red-200">
              <span className="h-4 w-4 animate-pulse rounded-full bg-red-500" /> {tx.enVivo}
            </div>
          </div>
        </div>
        )}

        {/* QR para subir la foto de la taza o de la mano (al cerrar ya no aplica) */}
        {cierre === "abierto" && !vertical && (
        <div className={`absolute flex items-center gap-5 rounded-3xl border border-oro/30 bg-black/45 p-4 ${escena ? "left-[1190px] right-[56px] top-[770px]" : "bottom-[245px] left-16 w-[560px] p-5"}`}>
          <div className={`shrink-0 overflow-hidden rounded-xl ${escena ? "h-[120px] w-[120px]" : "h-[150px] w-[150px]"}`} dangerouslySetInnerHTML={{ __html: qr }} />
          <p className={`leading-snug text-texto ${escena ? "text-xl" : "text-2xl"}`}>
            ¿Tu <span className="text-oro-suave">limpia con huevo</span>, tu taza o tu mano? Sube la foto en <span className="text-oro-suave">miarcana.com/vivo</span>
          </p>
        </div>
        )}

        {/* Sibila (el rostro vectorial; sobre la pintura no hace falta) */}
        {!escena && !vertical && (
        <div className="absolute left-16 top-[180px] flex w-[560px] flex-col items-center">
          <div className="relative flex h-[330px] w-[330px] items-center justify-center">
            {/* Anillos que giran en sentidos opuestos */}
            <div className="absolute inset-[-28px] rounded-full border border-dashed border-oro/30 vivo-girar" />
            <div className="absolute inset-[-10px] rounded-full border border-violeta/40 vivo-girar-inverso" />
            <div
              className="flex h-full w-full items-center justify-center rounded-full border-2 border-oro/60 vivo-respirar"
              style={{
                transform: `scale(${1 + nivel * 0.05})`,
                transition: "transform 80ms linear",
                background: "radial-gradient(circle, rgba(139,108,246,0.55), rgba(26,15,58,0.9) 70%)",
                boxShadow: `0 0 ${60 + nivel * 140}px rgba(241,217,154,${0.25 + nivel * 0.45}), inset 0 0 80px rgba(0,0,0,0.6)`,
              }}
            >
              <div className="vivo-flotar">
                <RostroSibila tamano={318} nivel={nivel} />
              </div>
            </div>
          </div>
          <p className="mt-5 font-display text-5xl text-oro-suave">Sibila</p>
          <p className="mt-1 text-xl text-texto-suave">{tx.lecturasEnVivo}</p>
        </div>
        )}

        {/* «La carta escondida»: tapa la pregunta y las cartas mientras dura el juego */}
        {juego && cierre === "abierto" && (
          <div className={`absolute ${derecha} z-10 flex flex-col rounded-3xl border border-oro/40 bg-[#0d0820]/95 aparecer ${xl ? "top-[945px] h-[590px] overflow-hidden p-6" : vertical ? "top-[640px] h-[860px] p-8" : escena ? "top-[110px] h-[640px] p-7" : "top-[170px] h-[720px] p-9"}`}>
            <p className="text-2xl uppercase tracking-[0.25em] text-violeta-suave">🃏 La carta escondida</p>
            <p className={`mt-1 font-display leading-tight text-oro-suave ${compacto ? "text-[40px]" : "text-[48px]"}`}>
              {juego.carta ? (juego.ganador ? `¡${juego.ganador} la encontró!` : "Se escondió muy bien…") : "¿Cuál es? Escríbela en el chat"}
            </p>
            <div className={`mt-5 flex flex-1 gap-8 ${vertical && !xl ? "flex-col items-center" : ""}`}>
              <div className={`relative shrink-0 ${compacto ? "h-[330px] w-[190px]" : "h-[400px] w-[230px]"}`} style={{ perspective: 1200 }}>
                <div className="absolute inset-0 transition-transform duration-700" style={{ transformStyle: "preserve-3d", transform: juego.carta ? "rotateY(180deg)" : "none" }}>
                  <div className="absolute inset-0 flex items-center justify-center rounded-2xl border-4 border-oro/70 vivo-carta" style={{ backfaceVisibility: "hidden", background: "repeating-linear-gradient(45deg, #2a1a5e 0 14px, #21134d 14px 28px)" }}>
                    <span className="font-display text-[140px] text-oro-suave">?</span>
                  </div>
                  {juego.carta && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/cartas/rider/${juego.carta.id}.webp`} alt={juego.carta.nombre} className="absolute inset-0 h-full w-full rounded-2xl border-4 border-oro/80 object-cover" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} />
                  )}
                </div>
                {juego.carta && <div className="pointer-events-none absolute inset-[-30px] rounded-3xl vivo-destello" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                {juego.carta && <p className={`font-display text-oro-suave ${compacto ? "text-4xl" : "text-5xl"}`}>{juego.carta.nombre}</p>}
                {juego.pistas.map((p, i) => (
                  <p key={i} className={`aparecer rounded-2xl border px-5 py-3 leading-snug ${i === juego.pistas.length - 1 && !juego.carta ? "border-oro/60 bg-oro/10" : "border-borde bg-black/30"} ${compacto ? "text-2xl" : "text-[28px]"}`}>
                    ✦ {p}
                  </p>
                ))}
                {!juego.carta && <p className={`mt-auto text-texto-suave ${compacto ? "text-xl" : "text-2xl"}`}>Quien la escriba primero pasa de primero en la fila 🏆</p>}
              </div>
            </div>
          </div>
        )}

        {/* Pregunta */}
        <div key={lectura?.id ?? "espera"} dir={idioma === "ar" ? "rtl" : undefined} className={`absolute ${derecha} rounded-3xl border border-oro/30 bg-black/55 aparecer ${xl ? "top-[950px] px-6 py-3" : vertical ? "top-[650px] px-7 py-4" : escena ? "top-[120px] px-8 py-5" : "top-[180px] px-10 py-6"}`}>
          {cierre !== "abierto" ? (
            <>
              <p className="text-2xl text-violeta-suave">{tx.seAcabo}</p>
              <p className={`mt-2 font-display leading-tight text-oro-suave ${compacto ? "text-[36px]" : "text-[44px]"}`}>{tx.gracias}</p>
            </>
          ) : lectura ? (
            <>
              <p className="text-2xl text-violeta-suave">
                {tx.tipos[lectura.tipo]} · {lectura.autor}
                {lectura.origen === "facebook" ? " · Facebook" : lectura.origen === "instagram" ? " · Instagram" : ""}
                {lectura.signo ? ` · ${lectura.signo}` : ""}
              </p>
              {lectura.origen === "sistema" ? (
                // Lectura «para todos»: en vez de repetir la pregunta genérica, se muestra qué puede escribir cada quien.
                <div key={instruccion} className="aparecer">
                  <p className="mt-2 text-xl text-violeta-suave">{vertical ? tx.escribeComentarios : tx.escribeChat} · {tx.instrucciones[instruccion % tx.instrucciones.length].titulo}</p>
                  <p dir="auto" className={`mt-1 font-display leading-tight text-oro-suave ${compacto ? "text-[36px]" : "text-[44px]"}`}>«{tx.instrucciones[instruccion % tx.instrucciones.length].ejemplo}»</p>
                </div>
              ) : (
                <p dir="auto" className={`mt-2 line-clamp-2 font-display leading-tight text-oro-suave ${compacto ? "text-[36px]" : "text-[44px]"}`}>{lectura.pregunta ? `«${lectura.pregunta}»` : `${tx.lecturaPara} ${lectura.autor}`}</p>
              )}
            </>
          ) : (
            <div key={instruccion} className="aparecer">
              <p className="text-2xl text-violeta-suave">{vertical ? tx.escribeComentarios : tx.escribeChat} · {tx.instrucciones[instruccion % tx.instrucciones.length].titulo}</p>
              <p className={`mt-2 font-display leading-tight text-oro-suave ${compacto ? "text-[36px]" : "text-[44px]"}`}>«{tx.instrucciones[instruccion % tx.instrucciones.length].ejemplo}»</p>
            </div>
          )}
        </div>

        {/* Lo que se lee: cartas, foto, aura, número o signo (al cerrar, la invitación a suscribirse) */}
        {cierre !== "abierto" ? (
          <div className={`absolute ${derecha} flex flex-col items-center justify-center gap-6 text-center aparecer ${xl ? "top-[1090px] h-[300px]" : vertical ? "top-[800px] h-[420px]" : escena ? "top-[300px] h-[440px]" : "top-[400px] h-[460px]"}`}>
            <Bell className={`text-oro-suave vivo-campana ${compacto ? "h-24 w-24" : "h-32 w-32"}`} aria-hidden />
            <p className={`font-display leading-tight text-oro-suave ${compacto ? "text-[44px]" : "text-[56px]"}`}>{vertical ? tx.sigueme : tx.suscribete}</p>
            <p className={`text-texto ${compacto ? "text-[26px]" : "text-[32px]"}`}>{tx.proximo}</p>
            <p className={`text-violeta-suave ${compacto ? "text-[24px]" : "text-[28px]"}`}>{tx.cartaGratis} <span className="text-oro-suave">miarcana.com</span></p>
          </div>
        ) : !lectura || (Boolean(lectura.cartas?.length) && !lectura.grafico) ? (
        <div
          className={`absolute ${derecha} flex justify-center ${xl ? "top-[1100px] gap-6" : vertical ? "top-[800px] gap-6" : escena ? "top-[330px] gap-6" : "top-[400px] gap-12"}`}
          style={xl ? { transform: "scale(0.6)", transformOrigin: "top center" } : undefined}
        >
          {cartas.map((c, i) => {
            const visible = Boolean(lectura && c.id && volteadas > i);
            return (
              <div key={i} className={`flex flex-col items-center ${compacto ? "w-[210px]" : "w-[250px]"}`}>
                <p className={`mb-3 uppercase tracking-[0.2em] text-violeta-suave ${compacto ? "text-base" : "text-xl"}`}>{tx.posiciones[c.posicion] ?? c.posicion}</p>
                <div className={`relative vivo-carta ${compacto ? "h-[330px] w-[190px]" : "h-[400px] w-[230px]"}`} style={{ perspective: 1200, animationDelay: `${i * 0.7}s` }}>
                  <div className="absolute inset-0 transition-transform duration-700" style={{ transformStyle: "preserve-3d", transform: visible ? "rotateY(180deg)" : "none" }}>
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl border-4 border-oro/70" style={{ backfaceVisibility: "hidden", background: "repeating-linear-gradient(45deg, #2a1a5e 0 14px, #21134d 14px 28px)" }}>
                      <span className="text-8xl text-oro-suave">✦</span>
                    </div>
                    {c.id && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.imagen ?? `/cartas/rider/${c.id}.webp`}
                        alt={c.nombre}
                        className={`absolute inset-0 h-full w-full rounded-2xl border-4 border-oro/80 ${c.imagen?.startsWith("/runas/") ? "bg-[#120b26] object-contain p-4" : "object-cover"}`}
                        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      />
                    )}
                  </div>
                  {visible && <div key={`${lectura?.id}-${i}`} className="pointer-events-none absolute inset-[-30px] rounded-3xl vivo-destello" />}
                </div>
                <p className={`mt-3 h-9 font-display text-oro-suave ${compacto ? "text-2xl" : "text-3xl"}`}>{visible ? (/[\u0600-\u06ff]/.test(lectura?.texto ?? "") && !c.imagen ? (() => { const carta = MAZO.find((x) => x.id === c.id); return carta ? nombreCarta(carta, "ar") : c.nombre; })() : c.nombre) : ""}</p>
              </div>
            );
          })}
        </div>
        ) : lectura.grafico ? (
          // Carta astral, sinastría o cielo del horóscopo: se dibuja a tamaño completo.
          <div className={`absolute ${derecha} flex justify-center ${xl ? "top-[1090px]" : vertical ? "top-[790px]" : escena ? "top-[262px]" : "top-[380px]"}`} style={{ opacity: volteadas > 0 ? 1 : 0, transition: "opacity 700ms" }}>
            <GraficoEnVivo key={lectura.id} grafico={lectura.grafico} tamano={xl ? (vozPresentador ? 400 : 290) : vertical ? 470 : escena ? 440 : 520} />
          </div>
        ) : (
          <div className={`absolute ${derecha} flex items-center justify-center ${xl ? "top-[1030px] h-[420px]" : vertical ? "top-[790px] h-[460px]" : escena ? "top-[320px] h-[460px]" : "top-[400px] h-[460px]"}`} style={{ opacity: volteadas > 0 ? 1 : 0, transition: "opacity 700ms", transform: xl ? "scale(0.62)" : compacto ? "scale(0.82)" : undefined }}>
            {(tipo === "chocolate" || tipo === "mano" || tipo === "huevo") && lectura.imagen && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lectura.imagen} alt="" className="h-[440px] max-w-[720px] rounded-3xl border-4 border-oro/70 object-cover shadow-[0_30px_80px_rgba(0,0,0,0.6)]" />
            )}
            {tipo === "aura" && (
              <div className="flex flex-col items-center">
                <div
                  className="flex h-[380px] w-[380px] items-center justify-center rounded-full"
                  style={{ background: `radial-gradient(circle, ${COLOR_AURA[lectura.color ?? "violeta"] ?? "#8b6cf6"} 0%, rgba(11,7,22,0) 70%)`, boxShadow: `0 0 ${80 + nivel * 120}px ${COLOR_AURA[lectura.color ?? "violeta"] ?? "#8b6cf6"}` }}
                >
                  <span className="font-display text-6xl text-white drop-shadow-lg">{lectura.autor.split(" ")[0]}</span>
                </div>
                <p className="mt-6 font-display text-5xl capitalize text-oro-suave">Aura {lectura.color ?? ""}</p>
              </div>
            )}
            {tipo === "numerologia" && lectura.numero != null && (
              <div className="flex flex-col items-center">
                <div className="flex h-[340px] w-[340px] items-center justify-center rounded-full border-4 border-oro/70 bg-black/30">
                  <span className={`font-display leading-none text-oro-suave ${String(lectura.numero).length >= 4 ? "text-[115px]" : String(lectura.numero).length === 3 ? "text-[150px]" : "text-[200px]"}`}>{lectura.numero}</span>
                </div>
                {/* En árabe, sin espaciado entre letras: las separa y rompe la escritura ligada */}
                <p dir="auto" className={`mt-6 text-violeta-suave ${/[\u0600-\u06ff]/.test(lectura.etiquetaNumero ?? "") ? "text-4xl" : "text-3xl uppercase tracking-[0.25em]"}`}>{lectura.etiquetaNumero}</p>
              </div>
            )}
            {tipo === "pendulo" && <Pendulo respuesta={lectura.respuesta ?? ""} arabe={/[\u0600-\u06ff]/.test(lectura.texto ?? "")} />}
            {tipo === "iching" && lectura.lineas && (
              <div className="flex flex-col items-center">
                {/* Las seis líneas aparecen de abajo hacia arriba, como se lanzan las monedas */}
                <div className="flex flex-col-reverse gap-5">
                  {lectura.lineas.map((l, i) => (
                    <div key={i} className="aparecer flex w-[320px] justify-between" style={{ animationDelay: `${0.4 + i * 0.5}s` }}>
                      {l ? (
                        <span className="h-8 w-full rounded-md bg-oro-suave shadow-[0_0_24px_rgba(241,217,154,0.45)]" />
                      ) : (
                        <>
                          <span className="h-8 w-[43%] rounded-md bg-oro-suave shadow-[0_0_24px_rgba(241,217,154,0.45)]" />
                          <span className="h-8 w-[43%] rounded-md bg-oro-suave shadow-[0_0_24px_rgba(241,217,154,0.45)]" />
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <p className="aparecer mt-10 text-center font-display text-5xl text-oro-suave" style={{ animationDelay: "3.6s" }}>
                  {lectura.numero} · {lectura.etiquetaNumero}
                </p>
              </div>
            )}
            {tipo === "chino" && (
              <div className="flex flex-col items-center">
                {lectura.imagen && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lectura.imagen} alt="" className="h-[340px] w-[340px] rounded-full border-4 border-oro/70 object-cover shadow-[0_30px_80px_rgba(0,0,0,0.6)]" />
                )}
                <p className="mt-6 font-display text-6xl text-oro-suave">
                  {lectura.simbolo} {lectura.etiquetaNumero}
                </p>
              </div>
            )}
            {tipo === "horoscopo" && (
              <div className="flex flex-col items-center">
                <span className="font-display text-[260px] leading-none text-oro-suave">{`${lectura.simbolo ?? "✦"}\uFE0E`}</span>
                <p className="mt-4 font-display text-6xl text-oro-suave">{lectura.signo}</p>
              </div>
            )}
          </div>
        )}

        {/* Subtítulos */}
        {/* En el modo presentador no hay subtítulos: la lectura la dice quien presenta y no debe tapar la carta. */}
        {!vozPresentador && !(cierre === "fin" && !subtitulo) && (
        <div className={`absolute flex min-h-[110px] items-center justify-center rounded-3xl px-12 py-4 ${xl ? "left-[230px] right-[60px] top-[1395px] bg-black/60" : vertical ? `${camaraGrande ? "left-[262px]" : "left-[100px]"} right-[100px] top-[1275px] bg-black/60` : escena ? "bottom-[80px] left-16 right-[770px] bg-black/60" : "bottom-[80px] left-16 right-16 bg-black/45"}`}>
          <p key={subtitulo} dir="auto" className={`text-center leading-snug text-texto aparecer ${xl ? "text-[30px]" : compacto ? "text-[34px]" : "text-[38px]"}`}>{subtitulo}</p>
        </div>
        )}

        {/* Pie (en vertical, dos líneas cortas: abajo TikTok pone los comentarios) */}
        {vertical ? (
          <div className="absolute bottom-10 left-[110px] right-[110px] space-y-2 text-center text-2xl text-violeta-suave">
            {cierre !== "abierto" ? (
              <p dir="auto">✦ {tx.gracias} {tx.cartaGratis} <span className="text-oro-suave">miarcana.com</span></p>
            ) : (
              <>
                {idioma === "ar" ? (
                  <>
                    <p dir="rtl">{tx.ayuda[0]}</p>
                    <p dir="rtl" className="text-oro-suave">{tx.ayuda[1]}</p>
                  </>
                ) : (
                  <>
                    <p>Escribe en los comentarios tu <span className="text-oro-suave">signo y tu pregunta</span></p>
                    <p><span className="text-oro-suave">carta astral</span> + fecha · <span className="text-oro-suave">sinastría</span> + dos fechas · <span className="text-oro-suave">péndulo</span></p>
                  </>
                )}
              </>
            )}
          </div>
        ) : (
        <div className={`absolute bottom-5 left-0 right-0 text-center text-2xl text-violeta-suave ${escena ? "bg-black/40 py-2" : ""}`}>
          {cierre !== "abierto" ? (
            <>✦ Gracias por acompañarnos ✦ Suscríbete y activa la campanita ✦ Únete al grupo: <span className="text-oro-suave">miarcana.com/grupo</span> ✦ Tu carta del día es gratis en <span className="text-oro-suave">miarcana.com</span> ✦</>
          ) : (
            <>✦ Tu signo y tu pregunta ✦ <span className="text-oro-suave">carta astral</span> + fecha, hora y ciudad ✦ <span className="text-oro-suave">sinastría</span> + dos fechas ✦ ¿Huevo, taza o mano? <span className="text-oro-suave">miarcana.com/vivo</span> ✦ Grupo: <span className="text-oro-suave">miarcana.com/grupo</span> ✦</>
          )}
        </div>
        )}

        {aviso && <div className="absolute inset-x-0 top-1/2 mx-auto w-fit rounded-2xl bg-red-900/90 px-8 py-5 text-3xl">{aviso}</div>}
        {motivo && <div className={`absolute inset-x-0 z-30 mx-auto w-fit max-w-[860px] rounded-2xl bg-red-900/90 px-6 py-3 text-center text-xl text-red-50 ${vertical ? "bottom-[150px]" : "bottom-[140px]"}`}>⚠ {motivo}</div>}
        {sinVoz && <div className="absolute left-16 top-[130px] rounded-full bg-red-900/80 px-5 py-2 text-lg text-red-100">Esta lectura llegó sin voz (ElevenLabs): revisa «Probar la voz» en /admin/redes</div>}
        {pausa && (
          <div className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full border border-oro/50 bg-black/70 px-6 py-2 text-2xl text-oro-suave ${xl ? "top-[880px]" : vertical ? "top-[1200px]" : "bottom-[200px]"}`}>
            <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" /> Un momento: te hablan desde la mesa
          </div>
        )}
        {bloqueado && <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-5xl text-oro-suave">Toca la pantalla para activar el sonido</div>}
      </div>
    </div>
  );
}
