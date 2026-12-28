"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { estaInstalada, pedirInstalacion, usePuedeInstalar } from "@/lib/instalar";
import { useT } from "@/lib/i18n/cliente";
import type { Idioma } from "@/lib/i18n/idiomas";
import { EnlacePlay } from "./EnlacePlay";

const CERRADO = "arcana_banner_app_cerrado";
const SESIONES = "arcana_sesiones";
const CONTADA = "arcana_sesion_contada";
const DIAS_CERRADO = 14;
/** Donde el banner estorba o ya hay otra invitación a instalar. */
const OCULTAR = ["/app", "/juego", "/en-vivo", "/admin", "/entrar", "/registro", "/recuperar", "/vivo"];

/** Cuenta la visita (una por sesión del navegador) y decide si toca invitar: desde la segunda visita, si no lo cerró hace poco. */
function tocaMostrar() {
  if (estaInstalada()) return false;
  try {
    if (Date.now() - Number(localStorage.getItem(CERRADO) ?? 0) < DIAS_CERRADO * 86_400_000) return false;
    if (!sessionStorage.getItem(CONTADA)) {
      sessionStorage.setItem(CONTADA, "1");
      localStorage.setItem(SESIONES, String(Number(localStorage.getItem(SESIONES) ?? 0) + 1));
    }
    return Number(localStorage.getItem(SESIONES) ?? 0) >= 2;
  } catch {
    return false;
  }
}

const sinSuscripcion = () => () => {};

/** Franja bajo el encabezado que invita a instalar Arcana (solo en el navegador, nunca dentro de la app). */
const TEXTOS: Record<Idioma, { titulo: string; texto: string; boton: string; cerrar: string }> = {
  es: { titulo: "Instala Arcana", texto: " · tu carta escondida y tu cielo de hoy, a un toque. Y 1 crédito de regalo.", boton: "Instalar", cerrar: "No por ahora" },
  en: { titulo: "Install Arcana", texto: " · today's hidden card and your sky, one tap away. Plus 1 free credit.", boton: "Install", cerrar: "Not now" },
  pt: { titulo: "Instale a Arcana", texto: " · sua carta escondida e seu céu de hoje, a um toque. E 1 crédito de presente.", boton: "Instalar", cerrar: "Agora não" },
  fr: { titulo: "Installe Arcana", texto: " · ta carte cachée et ton ciel du jour, en un geste. Et 1 crédit offert.", boton: "Installer", cerrar: "Pas maintenant" },
  tr: { titulo: "Arcana'yı yükle", texto: " · günün gizli kartı ve gökyüzün tek dokunuşta. Üstelik 1 kredi hediye.", boton: "Yükle", cerrar: "Şimdi değil" },
  ar: { titulo: "ثبّت Arcana", texto: " · البطاقة المخفية وسماء اليوم بلمسة واحدة، ومعها نقطة هدية.", boton: "تثبيت", cerrar: "ليس الآن" },
  id: { titulo: "Pasang Arcana", texto: " · kartu tersembunyi dan langitmu hari ini, cukup sekali sentuh. Plus 1 kredit gratis.", boton: "Pasang", cerrar: "Nanti saja" },
  hi: { titulo: "Arcana इंस्टॉल करें", texto: " · आज का छिपा कार्ड और आपका आकाश, एक टैप में। साथ में 1 क्रेडिट मुफ़्त।", boton: "इंस्टॉल करें", cerrar: "अभी नहीं" },
};

/** En un Android donde la app vende, la franja lleva a Google Play (sin anunciar el crédito: ver TiendaPlay). */
const TEXTOS_PLAY: Record<Idioma, { titulo: string; texto: string; boton: string }> = {
  es: { titulo: "Arcana en Google Play", texto: " · tu carta escondida y tu cielo de hoy, a un toque.", boton: "Descargar" },
  en: { titulo: "Arcana on Google Play", texto: " · today's hidden card and your sky, one tap away.", boton: "Get it" },
  pt: { titulo: "Arcana no Google Play", texto: " · sua carta escondida e seu céu de hoje, a um toque.", boton: "Baixar" },
  fr: { titulo: "Arcana sur Google Play", texto: " · ta carte cachée et ton ciel du jour, en un geste.", boton: "Télécharger" },
  tr: { titulo: "Arcana Google Play'de", texto: " · günün gizli kartı ve gökyüzün tek dokunuşta.", boton: "İndir" },
  ar: { titulo: "Arcana على Google Play", texto: " · البطاقة المخفية وسماء اليوم بلمسة واحدة.", boton: "تنزيل" },
  id: { titulo: "Arcana di Google Play", texto: " · kartu tersembunyi dan langitmu hari ini, cukup sekali sentuh.", boton: "Unduh" },
  hi: { titulo: "Google Play पर Arcana", texto: " · आज का छिपा कार्ड और आपका आकाश, एक टैप में।", boton: "डाउनलोड" },
};

export function BannerInstalar({ play }: { play: boolean }) {
  const enCliente = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const ruta = usePathname();
  if (!enCliente || OCULTAR.some((r) => ruta === r || ruta.startsWith(r + "/"))) return null;
  return <Franja play={play} />;
}

function Franja({ play }: { play: boolean }) {
  const { idioma } = useT();
  const web = TEXTOS[idioma] ?? TEXTOS.es;
  const tx = play ? { ...web, ...TEXTOS_PLAY[idioma] } : web;
  const [visible, setVisible] = useState(tocaMostrar);
  const puede = usePuedeInstalar();
  if (!visible) return null;
  const cerrar = () => {
    try {
      localStorage.setItem(CERRADO, String(Date.now()));
    } catch {
      /* nada */
    }
    setVisible(false);
  };
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6">
      <div className="aparecer flex items-center gap-3 rounded-xl border border-oro/30 bg-superficie/90 p-2.5 pr-3 backdrop-blur">
        {/* eslint-disable-next-line @next/next/no-img-element -- ícono estático */}
        <img src="/marca/icono-192.png" alt="" className="h-9 w-9 shrink-0 rounded-lg" />
        <p className="min-w-0 flex-1 text-sm leading-snug">
          <span className="font-semibold">{tx.titulo}</span>
          <span className="text-texto-suave">{tx.texto}</span>
        </p>
        {play ? (
          <EnlacePlay boton="franja" className="boton boton-primario shrink-0 px-3 py-1.5 text-sm">
            {tx.boton}
          </EnlacePlay>
        ) : puede ? (
          <button
            type="button"
            onClick={async () => {
              if (await pedirInstalacion()) setVisible(false);
            }}
            className="boton boton-primario shrink-0 px-3 py-1.5 text-sm"
          >
            {tx.boton}
          </button>
        ) : (
          <Link href="/app" className="boton boton-primario shrink-0 px-3 py-1.5 text-sm">
            {tx.boton}
          </Link>
        )}
        <button type="button" onClick={cerrar} aria-label={tx.cerrar} className="shrink-0 px-1 text-texto-suave hover:text-texto">
          ✕
        </button>
      </div>
    </div>
  );
}
