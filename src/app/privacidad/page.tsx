import type { Metadata } from "next";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { fechaLarga } from "@/lib/i18n/formato";
import { CORREO_CONTACTO } from "@/lib/legal/textos";

/** Quién responde por los datos (lo piden Pinterest, Meta y Google al revisar las apps). */
const RESPONSABLE = {
  es: ["Responsable de los datos", "Arcana es un producto de SinVueltas S.A.S., Bogotá, Colombia. Para cualquier pregunta o solicitud sobre tus datos personales escribe a"],
  en: ["Data controller", "Arcana is a product of SinVueltas S.A.S., Bogotá, Colombia. For any question or request about your personal data, write to"],
  pt: ["Responsável pelos dados", "Arcana é um produto da SinVueltas S.A.S., Bogotá, Colômbia. Para qualquer dúvida ou pedido sobre seus dados pessoais, escreva para"],
  fr: ["Responsable des données", "Arcana est un produit de SinVueltas S.A.S., Bogotá, Colombie. Pour toute question ou demande concernant tes données personnelles, écris à"],
  tr: ["Veri sorumlusu", "Arcana, SinVueltas S.A.S. (Bogotá, Kolombiya) şirketinin bir ürünüdür. Kişisel verilerinle ilgili her soru veya talep için şu adrese yaz:"],
  ar: ["الجهة المسؤولة عن البيانات", "Arcana منتج من شركة SinVueltas S.A.S. في بوغوتا، كولومبيا. لأي سؤال أو طلب يخص البيانات الشخصية، يمكن المراسلة على"],
  id: ["Pengendali data", "Arcana adalah produk SinVueltas S.A.S., Bogotá, Kolombia. Untuk pertanyaan atau permintaan tentang data pribadimu, tulis ke"],
  hi: ["डेटा के लिए ज़िम्मेदार", "Arcana, SinVueltas S.A.S. (बोगोटा, कोलंबिया) का उत्पाद है। अपने निजी डेटा से जुड़े किसी भी सवाल या अनुरोध के लिए लिखें:"],
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.legal.privacidad.titulo };
}

export default async function Privacidad() {
  const [t, idioma] = await Promise.all([getT(), getIdioma()]);
  return (
    <article className="prosa mx-auto max-w-3xl">
      <h1 className="font-display text-4xl font-semibold text-oro-suave">{t.legal.privacidad.titulo}</h1>
      <p>{t.legal.privacidad.actualizado}: {fechaLarga("2026-11-24", idioma)}. {t.legal.privacidad.intro}</p>
      {t.legal.privacidad.secciones.map((s) => (
        <section key={s.titulo}>
          <h2>{s.titulo}</h2>
          <p>{s.texto}</p>
        </section>
      ))}
      <section>
        <h2>{(RESPONSABLE[idioma] ?? RESPONSABLE.es)[0]}</h2>
        <p>
          {(RESPONSABLE[idioma] ?? RESPONSABLE.es)[1]} <a href={`mailto:${CORREO_CONTACTO}`}>{CORREO_CONTACTO}</a>.
        </p>
      </section>
    </article>
  );
}
