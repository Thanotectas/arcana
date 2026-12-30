"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ImageDown, MessageCircle, Share2 } from "lucide-react";
import { accionMarcar } from "@/lib/mitades/acciones";
import { plantilla } from "@/lib/i18n/formato";
import { TEXTOS_MITADES } from "@/lib/mitades/textos";
import type { MercadoMitades } from "@/lib/mitades/tipos";

/** Mandar el enlace. El mensaje lo escribe y lo envía la persona desde su propio WhatsApp: Arcana no le escribe a nadie. */
export function MandarEnlace({ codigo, idioma, enlace, mensaje, boton }: { codigo: string; idioma: MercadoMitades; enlace: string; mensaje: string; boton: string }) {
  const t = TEXTOS_MITADES[idioma];
  const [copiado, setCopiado] = useState(false);
  const texto = plantilla(mensaje, { enlace });
  const marcar = () => void accionMarcar(codigo, "compartido").catch(() => {});
  async function copiar() {
    marcar();
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt(t.copiar, enlace);
    }
  }
  async function compartir() {
    if (!navigator.share) return copiar();
    marcar();
    await navigator.share({ text: texto }).catch(() => {});
  }
  return (
    <div className="space-y-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer" onClick={marcar} className="boton boton-whatsapp w-full py-3.5 text-base">
        <MessageCircle className="h-5 w-5" aria-hidden />
        {boton}
      </a>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copiar} className="boton boton-secundario px-3">
          {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          <span aria-live="polite">{copiado ? t.copiado : t.copiar}</span>
        </button>
        <button type="button" onClick={compartir} className="boton boton-secundario px-3">
          <Share2 className="h-4 w-4" aria-hidden />
          {t.otraApp}
        </button>
      </div>
    </div>
  );
}

/** Mientras se espera: pregunta si ya entró la otra persona y, cuando entra, muestra la lectura sin recargar. */
export function Esperar({ codigo, cadaMs = 15_000 }: { codigo: string; cadaMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let vivo = true;
    let veces = 0;
    const mirar = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await fetch(`/api/mitades/${codigo}/estado`).then((x) => x.json() as Promise<{ completo: boolean }>).catch(() => null);
      if (vivo && r?.completo) router.refresh();
    };
    // Cada 15 s los primeros 10 minutos (40 veces); después, solo al volver a la pestaña.
    const reloj = setInterval(() => (++veces > 40 ? clearInterval(reloj) : void mirar()), cadaMs);
    document.addEventListener("visibilitychange", mirar);
    return () => {
      vivo = false;
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", mirar);
    };
  }, [codigo, router, cadaMs]);
  return null;
}

/** Cuenta que alguien distinto de quien lo creó abrió el enlace (los robots de vista previa no ejecutan esto). */
export function MarcarAbierto({ codigo }: { codigo: string }) {
  useEffect(() => void accionMarcar(codigo, "abierto").catch(() => {}), [codigo]);
  return null;
}

/** La imagen para historias o estados; si el teléfono no comparte archivos, se abre para guardarla. */
export function CompartirImagen({ codigo, texto }: { codigo: string; texto: string }) {
  const [ocupado, setOcupado] = useState(false);
  const url = `/api/mitades/${codigo}/imagen?f=historia`;
  async function compartir() {
    setOcupado(true);
    try {
      const archivo = new File([await (await fetch(url)).blob()], "arcana.jpg", { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [archivo] })) await navigator.share({ files: [archivo] });
      else window.open(url, "_blank", "noopener");
    } catch {
      /* cancelado */
    } finally {
      setOcupado(false);
    }
  }
  return (
    <button type="button" onClick={compartir} disabled={ocupado} aria-busy={ocupado} className="boton boton-secundario w-full">
      <ImageDown className="h-4 w-4" aria-hidden />
      {texto}
    </button>
  );
}
