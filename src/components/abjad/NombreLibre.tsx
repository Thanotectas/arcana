"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MessageCircle, Share2, Sparkles } from "lucide-react";
import { VistaAbjad } from "@/components/vistas/VistaAbjad";
import { calcularAbjad, esEscrituraArabe, type ResultadoAbjad } from "@/lib/abjad/calculo";
import { COOKIE_NOMBRE, TEXTOS_NOMBRE_LIBRE, type MercadoNombre } from "@/lib/abjad/libre-textos";
import { TEXTOS_ABJAD } from "@/lib/abjad/textos";
import { plantilla } from "@/lib/i18n/formato";
import { NombreYGrafia } from "./CamposAbjad";

type Paso = "visita" | "resultado" | "compartido";

/** Cada paso cuenta una vez por pestaña: probar cinco nombres no son cinco personas. */
function anotar(evento: Paso, idioma: MercadoNombre) {
  try {
    const marca = `arcana_nombre_${evento}`;
    if (sessionStorage.getItem(marca)) return;
    sessionStorage.setItem(marca, "1");
  } catch {
    return;
  }
  const compartido = new URLSearchParams(location.search).get("utm_source") === "compartido";
  void fetch("/api/nombre/evento", { method: "POST", body: JSON.stringify({ evento, idioma, compartido }), headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

/**
 * Lectura del nombre sin cuenta: se escribe el nombre, se ve el número con sus letras y se comparte. La cuenta se ofrece
 * al final, para guardarlo y leerlo entero. Todo se calcula aquí; al servidor solo se le piden el mensaje corto de Sibila
 * (con tope) y la imagen para compartir.
 */
export function NombreLibre({ idioma, destino, costo, regalo }: { idioma: MercadoNombre; destino: string; costo: number; regalo: number }) {
  const t = TEXTOS_NOMBRE_LIBRE[idioma];
  const a = TEXTOS_ABJAD[idioma];
  const [resultado, setResultado] = useState<ResultadoAbjad | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [imagen, setImagen] = useState<{ archivo: File; url: string } | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const turno = useRef(0);
  const arriba = useRef<HTMLDivElement>(null);

  useEffect(() => anotar("visita", idioma), [idioma]);
  // Suelta la imagen anterior al probar otro nombre o al salir.
  useEffect(() => () => { if (imagen) URL.revokeObjectURL(imagen.url); }, [imagen]);

  const pedirImagen = useCallback(
    async (r: ResultadoAbjad) => {
      const res = await fetch("/api/nombre/tarjeta", { method: "POST", body: JSON.stringify({ nombre: r.persona.nombre, escritura: r.persona.escritura, idioma }), headers: { "content-type": "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      const archivo = new File([await res.blob()], "arcana.png", { type: "image/png" });
      return { archivo, url: URL.createObjectURL(archivo) };
    },
    [idioma],
  );

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const nombre = String(datos.get("nombre") ?? "").trim().slice(0, 40);
    if (!nombre) return setError(a.errores.nombre);
    const r = calcularAbjad({ nombre, escritura: String(datos.get("escritura") ?? "") }, idioma);
    if (r.persona.total <= 0) return setError(a.errores.escritura);
    setError(null);
    setResultado(r);
    setMensaje(null);
    setImagen(null);
    setLeyendo(true);
    arriba.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    anotar("resultado", idioma);
    const mio = ++turno.current;
    void fetch("/api/nombre/mensaje", { method: "POST", body: JSON.stringify({ nombre, escritura: r.persona.escritura, idioma }), headers: { "content-type": "application/json" } })
      .then((x) => x.json() as Promise<{ mensaje: string | null }>)
      .then((x) => mio === turno.current && setMensaje(x.mensaje))
      .catch(() => {})
      .finally(() => mio === turno.current && setLeyendo(false));
    // La imagen se prepara desde ya: el menú de compartir del celular solo abre si responde al instante.
    void pedirImagen(r).then((f) => mio === turno.current && setImagen(f)).catch(() => {});
  }

  const enlace = () => `${location.origin}${idioma === "es" ? "" : `/${idioma}`}/abjad?utm_source=compartido&utm_medium=nombre`;

  async function compartir() {
    if (!resultado) return;
    const texto = `${plantilla(t.mensaje, { n: resultado.persona.total })}\n${enlace()}`;
    let lista = imagen;
    if (!lista) {
      setPreparando(true);
      lista = await pedirImagen(resultado).catch(() => null);
      setImagen(lista);
      setPreparando(false);
    }
    const archivo = lista?.archivo;
    if (navigator.share) {
      try {
        await navigator.share(archivo && navigator.canShare?.({ files: [archivo] }) ? { files: [archivo], text: texto } : { text: texto });
        anotar("compartido", idioma);
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // cerró el menú sin compartir
      }
    }
    if (lista) {
      const ancla = document.createElement("a");
      ancla.href = lista.url;
      ancla.download = lista.archivo.name;
      ancla.click();
    }
    await navigator.clipboard?.writeText(texto).then(() => {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }, () => {});
    anotar("compartido", idioma);
  }

  function porWhatsApp() {
    if (!resultado) return;
    anotar("compartido", idioma);
    window.open(`https://wa.me/?text=${encodeURIComponent(`${plantilla(t.mensaje, { n: resultado.persona.total })} ${enlace()}`)}`, "_blank", "noopener,noreferrer");
  }

  /** El nombre viaja en una cookie del propio sitio hasta que la cuenta esté creada (también con Google o con el correo). */
  function recordar() {
    if (!resultado) return;
    const valor = encodeURIComponent(JSON.stringify({ n: resultado.persona.nombre, e: resultado.persona.escritura }));
    document.cookie = `${COOKIE_NOMBRE}=${valor}; path=/; max-age=86400; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  }

  const p = resultado?.persona;
  // Escrito en árabe, el nombre ya se ve en grande con sus letras: no se repite arriba en pequeño.
  const vista = resultado && p && { ...resultado, persona: { ...p, nombre: esEscrituraArabe(p.nombre) ? "" : p.nombre } };
  return (
    <div ref={arriba} className="scroll-mt-20 space-y-6">
      {!vista || !p ? (
        <form onSubmit={enviar} className="tarjeta fondo-arabesco space-y-5 border-oro/50 p-6 shadow-[0_0_40px_rgba(217,180,90,0.12)]" noValidate>
          <NombreYGrafia etiqueta={a.nombre} ayuda={a.nombreAyuda} etiquetaGrafia={a.escritura} campo="nombre" campoGrafia="escritura" requerido sinValor />
          {error && <p className="text-sm text-peligro" role="alert">{error}</p>}
          <button type="submit" className="boton boton-primario w-full sm:w-auto">
            <Sparkles className="h-4 w-4" aria-hidden /> {t.boton}
          </button>
        </form>
      ) : (
        <div className="space-y-6" aria-live="polite">
          <VistaAbjad entrada={{}} resultado={vista as unknown as Record<string, unknown>} idioma={idioma} />

          <section className="tarjeta space-y-4 p-6">
            <p className="font-display text-2xl leading-relaxed">{t.raices[p.raiz - 1]}</p>
            <p className="leading-relaxed text-texto">{plantilla(t.inicial[p.letras[0].elemento], { letra: p.letras[0].base })}</p>
            {(leyendo || mensaje) && (
              <div className="border-t border-borde pt-4">
                <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-violeta-suave">
                  {leyendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Sparkles className="h-3.5 w-3.5" aria-hidden />}
                  {leyendo ? t.leyendo : t.sibila}
                </p>
                {mensaje && <p className="aparecer font-display text-xl leading-relaxed text-oro-suave">{mensaje}</p>}
              </div>
            )}
          </section>

          {imagen && (
            // eslint-disable-next-line @next/next/no-img-element -- es la imagen recién creada para esta persona
            <img src={imagen.url} width={1080} height={1350} alt={t.imagenAlt} className="aparecer mx-auto h-auto w-full max-w-xs rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.55)]" />
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={compartir} disabled={preparando} className="boton boton-primario flex-1">
              {preparando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
              {preparando ? t.preparando : copiado ? t.copiado : t.compartir}
            </button>
            <button type="button" onClick={porWhatsApp} className="boton boton-whatsapp flex-1">
              <MessageCircle className="h-4 w-4" aria-hidden /> {t.whatsapp}
            </button>
          </div>

          <section className="tarjeta space-y-4 border-violeta/40 p-6">
            <div>
              <h2 className="font-display text-2xl text-oro-suave">{t.guardarTitulo}</h2>
              <p className="mt-1 text-sm leading-relaxed text-texto-suave">{plantilla(t.guardarTexto, { regalo, costo })}</p>
            </div>
            <Link href={destino} onClick={recordar} className="boton boton-secundario w-full sm:w-auto">{t.guardarBoton}</Link>
          </section>

          <p className="text-center">
            <button type="button" onClick={() => { turno.current++; setResultado(null); setLeyendo(false); }} className="boton boton-fantasma">{t.otro}</button>
          </p>
        </div>
      )}
      <p className="text-xs text-texto-suave">{a.marco}</p>
    </div>
  );
}
