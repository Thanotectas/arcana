"use client";

import { InvitacionCreditos } from "./InvitacionCreditos";

import { useActionState, useState } from "react";
import Link from "next/link";
import { accionCafe, accionHuevo, type EstadoAccion } from "@/lib/lecturas/acciones";
import { CapturaPalma } from "./CapturaPalma";
import { FotosExtra } from "./FotosExtra";
import { BotonEnviar } from "./BotonEnviar";
import { Aviso } from "./Aviso";
import { BotonVoz } from "./BotonVoz";
import { useT } from "@/lib/i18n/cliente";
import { textoErrorLectura } from "@/lib/i18n/errores";
import type { Idioma } from "@/lib/i18n/idiomas";

/** Huevo de Año Nuevo: la clara en un vaso de agua a la medianoche del 31, al sereno, y la foto el 1 de enero. */
const ANIO: Record<Idioma, { etiqueta: string; nota: string; pasos: [string, string, string] }> = {
  es: { etiqueta: "Es mi huevo de Año Nuevo 🎆", nota: "La tradición del 31 de diciembre: Sibila lee las figuras de la clara para tu año.", pasos: ["A la medianoche del 31, separa la clara de un huevo y échala en un vaso transparente con agua.", "Déjalo toda la noche al sereno: en la ventana, el balcón o el patio.", "La mañana del 1 de enero, fotografía el vaso de frente, con luz detrás o al lado."] },
  en: { etiqueta: "This is my New Year's egg 🎆", nota: "The December 31 tradition: Sibila reads the shapes of the egg white for your year.", pasos: ["At midnight on the 31st, separate an egg white and drop it into a clear glass of water.", "Leave it out overnight: on the windowsill, balcony or patio.", "On the morning of January 1, photograph the glass from the front, with light behind or beside it."] },
  pt: { etiqueta: "É o meu ovo de Ano-Novo 🎆", nota: "A tradição de 31 de dezembro: Sibila lê as figuras da clara para o seu ano.", pasos: ["À meia-noite do dia 31, separe a clara de um ovo e coloque-a num copo transparente com água.", "Deixe a noite toda ao sereno: na janela, na varanda ou no quintal.", "Na manhã de 1º de janeiro, fotografe o copo de frente, com luz atrás ou ao lado."] },
  fr: { etiqueta: "C'est mon œuf du Nouvel An 🎆", nota: "La tradition du 31 décembre : Sibila lit les formes du blanc d'œuf pour ton année.", pasos: ["À minuit le 31, sépare le blanc d'un œuf et verse-le dans un verre d'eau transparent.", "Laisse-le toute la nuit dehors : à la fenêtre, au balcon ou dans la cour.", "Le matin du 1er janvier, photographie le verre de face, avec la lumière derrière ou à côté."] },
  tr: { etiqueta: "Bu benim yılbaşı yumurtam 🎆", nota: "31 Aralık geleneği: Sibila yumurta akının şekillerini yeni yılın için okur.", pasos: ["31'i gece yarısı bir yumurtanın akını ayır ve şeffaf bir bardak suya koy.", "Bütün gece açık havada bırak: pencerede, balkonda ya da avluda.", "1 Ocak sabahı bardağı önden, ışık arkada ya da yanda olacak şekilde fotoğrafla."] },
  ar: { etiqueta: "هذه بيضة رأس السنة 🎆", nota: "تقليد ليلة ٣١ ديسمبر: تقرأ سيبيلا أشكال بياض البيض لعامك.", pasos: ["عند منتصف ليلة ٣١، افصل بياض بيضة وضعه في كوب ماء شفاف.", "اتركه طوال الليل في الهواء: على النافذة أو الشرفة أو في الفناء.", "صباح ١ يناير، صوّر الكوب من الأمام والضوء خلفه أو بجانبه."] },
  id: { etiqueta: "Ini telur Tahun Baruku 🎆", nota: "Tradisi 31 Desember: Sibila membaca bentuk putih telur untuk tahunmu.", pasos: ["Tengah malam tanggal 31, pisahkan putih telur dan masukkan ke gelas bening berisi air.", "Biarkan semalaman di udara terbuka: di jendela, balkon, atau halaman.", "Pagi 1 Januari, foto gelasnya dari depan dengan cahaya di belakang atau samping."] },
  hi: { etiqueta: "यह मेरा नए साल का अंडा है 🎆", nota: "31 दिसंबर की परंपरा: Sibila अंडे की सफ़ेदी की आकृतियाँ आपके साल के लिए पढ़ती है।", pasos: ["31 की आधी रात, एक अंडे की सफ़ेदी अलग करें और पानी भरे पारदर्शी गिलास में डालें।", "पूरी रात खुले में रहने दें: खिड़की, बालकनी या आँगन में।", "1 जनवरी की सुबह गिलास की सामने से फ़ोटो लें, रोशनी पीछे या बगल में हो।"] },
};

/** Lectura del café o limpia con huevo: pasos, foto y pregunta opcional. */
export function FormularioFotoOraculo({ tipo, anio: anioInicial = false, suerte = false }: { tipo: "cafe" | "huevo"; anio?: boolean; /** El huevo de Año Nuevo se lee en /suerte: aquí solo va el enlace. */ suerte?: boolean }) {
  const { t, idioma } = useT();
  const [anio, setAnio] = useState(tipo === "huevo" && anioInicial);
  const ta = ANIO[idioma] ?? ANIO.es;
  const [estado, enviar] = useActionState<EstadoAccion, FormData>(tipo === "cafe" ? accionCafe : accionHuevo, {});
  const [pregunta, setPregunta] = useState("");
  const textos = t[tipo];

  const mensajeError = (() => {
    switch (estado.error) {
      case "FOTO_FORMATO": return t.quiromancia.errores.formato;
      case "FOTO_TAMANO": return t.quiromancia.errores.tamano;
      case "FOTO_SUBIR": return t.quiromancia.errores.subir;
      default: return textoErrorLectura(estado.error, t);
    }
  })();

  return (
    <form action={enviar} className="space-y-6">
      {mensajeError && (
        estado.error === "SIN_CREDITOS" ? (
          <InvitacionCreditos />
        ) : (
        <Aviso>
          {mensajeError} {estado.error === "SIN_CREDITOS" && <Link href="/creditos" className="underline">{t.comun.comprarCreditos}</Link>}
        </Aviso>
        )
      )}

      {tipo === "huevo" && suerte && (
        <Link href="/suerte" className="block rounded-xl border border-oro/40 bg-oro/5 p-3 text-sm">
          <span className="font-semibold text-oro-suave underline">¿Es tu huevo del 31 a medianoche?</span>
          <span className="mt-0.5 block text-texto-suave">Ese no es una limpia: cuenta cómo viene tu 2027 y tiene su propia lectura.</span>
        </Link>
      )}
      {tipo === "huevo" && !suerte && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-oro/40 bg-oro/5 p-3 text-sm">
          <input type="checkbox" name="anioNuevo" value="1" checked={anio} onChange={(e) => setAnio(e.target.checked)} className="mt-1 h-4 w-4 accent-[#d9b45a]" />
          <span>
            <span className="font-semibold text-oro-suave">{ta.etiqueta}</span>
            <span className="mt-0.5 block text-texto-suave">{ta.nota}</span>
          </span>
        </label>
      )}

      <ol className="grid gap-3 text-sm text-texto-suave sm:grid-cols-3">
        {(anio ? ta.pasos : (textos.pasos as readonly string[])).map((p, i) => (
          <li key={i} className="rounded-xl border border-borde bg-white/[0.02] p-3">
            <span className="font-display text-lg text-oro">{i + 1}</span>
            <p className="mt-1">{p}</p>
          </li>
        ))}
      </ol>

      <CapturaPalma variante={tipo} />

      <FotosExtra tipo={tipo} />

      <div>
        <label className="etiqueta" htmlFor="pregunta">{textos.pregunta}</label>
        <textarea id="pregunta" name="pregunta" rows={2} maxLength={300} className="campo" value={pregunta} onChange={(e) => setPregunta(e.target.value)} />
        <div className="mt-2"><BotonVoz valor={pregunta} onChange={(v) => setPregunta(v.slice(0, 300))} /></div>
      </div>

      <BotonEnviar cargando={textos.subiendo}>{textos.leer}</BotonEnviar>
    </form>
  );
}
