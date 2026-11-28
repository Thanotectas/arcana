"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import { IconoCatalogo } from "./IconoCatalogo";
import type { ItemCatalogoTexto } from "@/lib/catalogo";
import type { Idioma } from "@/lib/i18n/idiomas";

type Enlace = { href: string; etiqueta: string };

const TEXTOS: Record<Idioma, { buscar: string; placeholder: string; vacio: string; paginas: string; lecturas: string }> = {
  es: { buscar: "Buscar", placeholder: "Busca una lectura: tarot, mano, sueños, nombre…", vacio: "No encontramos nada con esas palabras. Prueba con otra o mira todo en Explorar.", paginas: "Páginas", lecturas: "Lecturas y herramientas" },
  en: { buscar: "Search", placeholder: "Search a reading: tarot, palm, dreams, name…", vacio: "Nothing found with those words. Try another or see everything in Explore.", paginas: "Pages", lecturas: "Readings and tools" },
  pt: { buscar: "Buscar", placeholder: "Busque uma leitura: tarô, mão, sonhos, nome…", vacio: "Não encontramos nada com essas palavras. Tente outra ou veja tudo em Explorar.", paginas: "Páginas", lecturas: "Leituras e ferramentas" },
  fr: { buscar: "Rechercher", placeholder: "Cherche une lecture : tarot, main, rêves, prénom…", vacio: "Rien trouvé avec ces mots. Essaie autre chose ou vois tout dans Explorer.", paginas: "Pages", lecturas: "Lectures et outils" },
  tr: { buscar: "Ara", placeholder: "Bir okuma ara: tarot, el, rüya, isim…", vacio: "Bu kelimelerle bir şey bulamadık. Başka bir şey dene ya da hepsini Keşfet'te gör.", paginas: "Sayfalar", lecturas: "Okumalar ve araçlar" },
  ar: { buscar: "بحث", placeholder: "ابحث عن قراءة: تاروت، كف، أحلام، اسم…", vacio: "لم نجد شيئًا بهذه الكلمات. جرّب كلمة أخرى أو شاهد كل شيء في «استكشف».", paginas: "صفحات", lecturas: "قراءات وأدوات" },
  id: { buscar: "Cari", placeholder: "Cari bacaan: tarot, telapak tangan, mimpi, nama…", vacio: "Tidak ada yang cocok dengan kata itu. Coba kata lain atau lihat semuanya di Jelajahi.", paginas: "Halaman", lecturas: "Bacaan dan alat" },
  hi: { buscar: "खोजें", placeholder: "रीडिंग खोजें: टैरो, हथेली, सपने, नाम…", vacio: "इन शब्दों से कुछ नहीं मिला। कोई और शब्द आज़माइए या सब कुछ एक्सप्लोर में देखिए।", paginas: "पेज", lecturas: "रीडिंग और टूल" },
};

/** Minúsculas, sin tildes ni vocales cortas árabes, para comparar lo escrito con los textos. */
function normal(s: string) {
  return s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ًͯ-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
}

/**
 * La lupa del encabezado: busca entre todas las lecturas y herramientas (por nombre y descripción, en el idioma de la
 * página) y las páginas principales. Se abre con la lupa, con «/» o con Ctrl/⌘ + K; Enter va al primer resultado.
 */
export function Buscador({ idioma, items, paginas }: { idioma: Idioma; items: ItemCatalogoTexto[]; paginas: Enlace[] }) {
  const t = TEXTOS[idioma];
  const [abierto, setAbierto] = useState(false);
  const [q, setQ] = useState("");
  const [activo, setActivo] = useState(0);
  const entrada = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const ruta = usePathname();
  // Al cambiar de página se cierra (ajuste de estado durante el render, sin efecto).
  const [rutaAbierta, setRutaAbierta] = useState(ruta);
  if (ruta !== rutaAbierta) {
    setRutaAbierta(ruta);
    setAbierto(false);
  }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const escribiendo = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !escribiendo)) {
        e.preventDefault();
        setAbierto(true);
      } else if (e.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const id = requestAnimationFrame(() => entrada.current?.focus());
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = "";
    };
  }, [abierto]);

  const resultados = useMemo(() => {
    const palabras = normal(q).split(/\s+/).filter(Boolean);
    const coincide = (texto: string) => palabras.every((p) => texto.includes(p));
    if (!palabras.length) return { lecturas: items.slice(0, 8), paginas: [] as Enlace[] };
    // Primero lo que coincide en el nombre; después, lo que coincide en la descripción.
    const conPuntos = items
      .map((i) => ({ i, nombre: normal(i.nombre), todo: normal(`${i.nombre} ${i.descripcion} ${i.href}`) }))
      .filter((x) => coincide(x.todo))
      .sort((a, b) => Number(coincide(b.nombre)) - Number(coincide(a.nombre)));
    return { lecturas: conPuntos.map((x) => x.i).slice(0, 10), paginas: paginas.filter((p) => coincide(normal(`${p.etiqueta} ${p.href}`))).slice(0, 5) };
  }, [q, items, paginas]);
  const lista = [...resultados.lecturas.map((i) => i.href), ...resultados.paginas.map((p) => p.href)];

  function teclaEnCaja(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActivo((a) => Math.min(a + 1, lista.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && lista[activo]) {
      e.preventDefault();
      router.push(lista[activo]);
      setAbierto(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} aria-label={t.buscar} title={`${t.buscar} (/)`} className="flex h-9 w-9 items-center justify-center rounded-full border border-borde text-texto-suave transition hover:border-oro/50 hover:text-oro-suave">
        <Search className="h-4 w-4" aria-hidden />
      </button>
      {/* Fuera del encabezado (su desenfoque atraparía la capa fija): directo en el body. */}
      {abierto && createPortal(
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[10vh] backdrop-blur-sm" onClick={() => setAbierto(false)} role="dialog" aria-modal="true" aria-label={t.buscar}>
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-borde bg-[#120b26] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-borde px-4">
              <Search className="h-5 w-5 shrink-0 text-oro-suave" aria-hidden />
              <input
                ref={entrada}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActivo(0);
                }}
                onKeyDown={teclaEnCaja}
                placeholder={t.placeholder}
                className="w-full bg-transparent py-4 text-base text-texto outline-none placeholder:text-texto-suave/70"
                dir="auto"
                aria-label={t.buscar}
              />
              <button type="button" onClick={() => setAbierto(false)} aria-label="Esc" className="rounded-full p-1 text-texto-suave hover:text-texto">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {lista.length === 0 && <p className="px-3 py-6 text-center text-sm text-texto-suave">{t.vacio}</p>}
              {resultados.lecturas.length > 0 && <p className="px-3 pb-1 pt-2 text-xs uppercase tracking-widest text-violeta-suave">{t.lecturas}</p>}
              {resultados.lecturas.map((i, k) => (
                <Link key={i.href} href={i.href} onClick={() => setAbierto(false)} onMouseEnter={() => setActivo(k)} className={`flex items-start gap-3 rounded-xl px-3 py-2 transition ${activo === k ? "bg-white/10" : "hover:bg-white/5"}`}>
                  <IconoCatalogo clave={i.clave} className="mt-0.5 h-5 w-5 shrink-0 text-oro-suave" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-texto">{i.nombre}</span>
                      <span className="shrink-0 text-xs text-texto-suave">{i.costoTexto}</span>
                    </span>
                    <span className="line-clamp-1 text-sm text-texto-suave">{i.descripcion}</span>
                  </span>
                </Link>
              ))}
              {resultados.paginas.length > 0 && <p className="px-3 pb-1 pt-3 text-xs uppercase tracking-widest text-violeta-suave">{t.paginas}</p>}
              {resultados.paginas.map((p, k) => {
                const n = resultados.lecturas.length + k;
                return (
                  <Link key={p.href} href={p.href} onClick={() => setAbierto(false)} onMouseEnter={() => setActivo(n)} className={`block rounded-xl px-3 py-2 text-texto transition ${activo === n ? "bg-white/10" : "hover:bg-white/5"}`}>
                    {p.etiqueta}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
