import Link from "next/link";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { TEXTOS_LEGALES_EXTRA } from "@/lib/legal/textos";
import { CANAL_WHATSAPP, MENSAJE_INSTAGRAM, REDES, TELEGRAM, WHATSAPP } from "@/lib/marca/redes";
import { IconoRed } from "./IconoRed";
import { comprasVisibles } from "@/lib/plataforma";

export async function PiePagina() {
  const [t, idioma, compras] = await Promise.all([getT(), getIdioma(), comprasVisibles()]);
  return (
    <footer className="border-t border-borde py-8 text-sm text-texto-suave">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
        <nav className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/que-carta-eres" className="text-oro-suave hover:text-texto">{t.pie.testCarta}</Link>
          <Link href="/alma-vieja" className="text-oro-suave hover:text-texto">{t.pie.testAlma}</Link>
          <Link href="/matriz-del-destino" className="hover:text-texto">{t.pie.matrizDestino}</Link>
          <Link href="/significado-tarot" className="hover:text-texto">{t.pie.guiaTarot}</Link>
          <Link href="/signos-zodiacales" className="hover:text-texto">{t.pie.guiaSignos}</Link>
          <Link href="/compatibilidad-signos" className="hover:text-texto">{t.pie.guiaCompatibilidad}</Link>
          <Link href="/horoscopo" className="hover:text-texto">{t.nav.horoscopo}</Link>
          <Link href="/luna" className="hover:text-texto">{t.luna.titulo}</Link>
        </nav>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/terminos" className="hover:text-texto">{t.pie.terminos}</Link>
            <Link href="/privacidad" className="hover:text-texto">{t.pie.privacidad}</Link>
            {compras && <Link href="/precios" className="hover:text-texto">{t.pie.precios}</Link>}
            <Link href="/reembolsos" className="hover:text-texto">{TEXTOS_LEGALES_EXTRA[idioma].precios.enlaces.reembolsos}</Link>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            {WHATSAPP.activo ? (
              <a href={WHATSAPP.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-exito/40 px-3 py-1.5 text-exito transition hover:border-exito hover:text-texto" title={`WhatsApp ${WHATSAPP.visible}`}>
                <IconoRed id="whatsapp" className="h-4 w-4" />
                <span>{t.pie.whatsapp}</span>
              </a>
            ) : (
              <a href={MENSAJE_INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-oro/40 px-3 py-1.5 text-oro-suave transition hover:border-oro hover:text-texto" title={`Instagram ${MENSAJE_INSTAGRAM.usuario}`}>
                <IconoRed id="instagram" className="h-4 w-4" />
                <span>{t.pie.whatsapp}</span>
              </a>
            )}
            <a href={CANAL_WHATSAPP.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-exito/40 px-3 py-1.5 text-exito transition hover:border-exito hover:text-texto" title={CANAL_WHATSAPP.nombre}>
              <IconoRed id="whatsapp" className="h-4 w-4" />
              <span>{t.pie.canal}</span>
            </a>
            {TELEGRAM.activo && (
              <a href={TELEGRAM.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-borde px-3 py-1.5 transition hover:border-oro/50 hover:text-oro-suave" title={`Telegram ${TELEGRAM.usuario}`}>
                <IconoRed id="telegram" className="h-4 w-4" />
                <span>Telegram</span>
              </a>
            )}
            <span className="text-xs uppercase tracking-[0.25em] text-violeta-suave">{t.pie.siguenos}</span>
            {REDES.map((r) => (
              <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full border border-borde px-3 py-1.5 transition hover:border-oro/50 hover:text-oro-suave" title={`${r.nombre} ${r.usuario}`}>
                <IconoRed id={r.id} className="h-4 w-4" />
                <span className="hidden sm:inline">{r.usuario}</span>
              </a>
            ))}
          </div>
        </div>
        <p>
          © {new Date().getFullYear()} {t.comun.marca}. {t.pie.aviso}
        </p>
      </div>
    </footer>
  );
}
