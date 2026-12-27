"use client";

import { useState, useSyncExternalStore } from "react";
import { PenLine } from "lucide-react";
import { useT } from "@/lib/i18n/cliente";
import type { Idioma } from "@/lib/i18n/idiomas";
import { FICHA_PLAY } from "@/lib/marca/play";
import { contarPlay } from "./EnlacePlay";

/**
 * Invitación a dejar una reseña en Google Play. Solo dentro de la app de Google Play y al final de una lectura ya escrita,
 * desde la segunda (lo decide la página). Sigue las reglas de Google:
 * - No ofrece créditos ni nada a cambio (política de calificaciones y reseñas).
 * - No pregunta antes si le gustó ni cuántas estrellas daría, y le sale igual a todo el mundo.
 * - Es un botón, así que abre la ficha de Play: la ventana de reseña integrada no se debe poner detrás de un botón.
 * Vive en la web, por eso no necesita una versión nueva en Play Console.
 */
const TEXTOS: Record<Idioma, { titulo: string; texto: string; boton: string; luego: string }> = {
  es: { titulo: "Tu reseña guía a quien aún no conoce Arcana", texto: "Cuenta en Google Play cómo ha sido tu experiencia, con tus palabras. Toma un minuto.", boton: "Escribir mi reseña", luego: "Ahora no" },
  en: { titulo: "Your review guides people who don't know Arcana yet", texto: "Share your experience on Google Play, in your own words. It takes a minute.", boton: "Write my review", luego: "Not now" },
  pt: { titulo: "Sua avaliação guia quem ainda não conhece a Arcana", texto: "Conte no Google Play como foi a sua experiência, com as suas palavras. Leva um minuto.", boton: "Escrever minha avaliação", luego: "Agora não" },
  fr: { titulo: "Ton avis guide ceux qui ne connaissent pas encore Arcana", texto: "Raconte ton expérience sur Google Play, avec tes mots. Ça prend une minute.", boton: "Écrire mon avis", luego: "Pas maintenant" },
  tr: { titulo: "Yorumun, Arcana'yı henüz tanımayanlara yol gösterir", texto: "Deneyimini Google Play'de kendi sözlerinle anlat. Bir dakika sürer.", boton: "Yorumumu yaz", luego: "Şimdi değil" },
  ar: { titulo: "رأيك دليل لمن لم يتعرّف بعد على Arcana", texto: "شاركنا تجربتك على Google Play بكلماتك. لا يستغرق الأمر أكثر من دقيقة.", boton: "كتابة رأيي", luego: "ليس الآن" },
  id: { titulo: "Ulasanmu memandu mereka yang belum mengenal Arcana", texto: "Ceritakan pengalamanmu di Google Play dengan kata-katamu sendiri. Hanya semenit.", boton: "Tulis ulasanku", luego: "Nanti saja" },
  hi: { titulo: "आपकी समीक्षा उन्हें राह दिखाती है जो Arcana को अभी नहीं जानते", texto: "Google Play पर अपना अनुभव अपने शब्दों में बताइए। बस एक मिनट लगता है।", boton: "अपनी समीक्षा लिखें", luego: "अभी नहीं" },
};

const CLAVE = "arcana_resena";
const DIAS_LUEGO = 60;

/** «hecha»: ya tocó el botón y no se le vuelve a pedir. Un número: cuándo dijo «ahora no». */
function toca() {
  try {
    const v = localStorage.getItem(CLAVE);
    if (!v) return true;
    return v !== "hecha" && Date.now() - Number(v) > DIAS_LUEGO * 86_400_000;
  } catch {
    return false; // Sin memoria se la pediríamos en cada lectura.
  }
}

const sinSuscripcion = () => () => {};

export function PedirResena() {
  const enCliente = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  return enCliente ? <Invitacion /> : null;
}

function Invitacion() {
  const { idioma } = useT();
  const t = TEXTOS[idioma] ?? TEXTOS.es;
  const [visible, setVisible] = useState(toca);
  if (!visible) return null;
  const cerrar = (valor: string) => {
    try {
      localStorage.setItem(CLAVE, valor);
    } catch {
      /* nada */
    }
    setVisible(false);
  };
  return (
    <aside className="tarjeta aparecer flex flex-wrap items-center gap-4 border-oro/40 bg-gradient-to-br from-violeta/20 to-oro/10 p-5 sm:p-6">
      {/* eslint-disable-next-line @next/next/no-img-element -- ícono estático */}
      <img src="/marca/icono-192.png" alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-2xl shadow-[0_0_36px_rgba(139,108,246,0.5)]" />
      <div className="min-w-0 flex-1 basis-52 space-y-1">
        <p className="font-display text-2xl leading-tight text-oro-suave">{t.titulo}</p>
        <p className="text-sm text-texto-suave">{t.texto}</p>
      </div>
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <a
          href={FICHA_PLAY}
          onClick={() => {
            contarPlay("resena", "app:lectura");
            // Después del toque: si se quitara el enlace en el acto, algunos navegadores cancelan la salida.
            setTimeout(() => cerrar("hecha"), 1500);
          }}
          rel="noopener"
          className="boton boton-primario flex-1 sm:flex-none"
        >
          <PenLine className="h-4 w-4" aria-hidden /> {t.boton}
        </a>
        <button type="button" onClick={() => cerrar(String(Date.now()))} className="boton boton-fantasma px-3 text-sm">
          {t.luego}
        </button>
      </div>
    </aside>
  );
}
