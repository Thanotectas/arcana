import type { Idioma } from "@/lib/i18n/idiomas";
import type { BotonPlay } from "@/lib/marca/play";
import { EnlacePlay } from "./EnlacePlay";

/**
 * Invitación a la app de Google Play, solo en un Android y donde la app vende (instalarDesdePlay):
 * - «app»: en /app va antes que la instalación web.
 * - «lectura»: al terminar una lectura en el navegador.
 * En la app, Google cobra con los medios de cada país (saldo del celular, tarjetas locales) y los créditos quedan en la
 * misma cuenta. Aquí no se anuncia el crédito de regalo por instalar: junto a Google Play, un premio por instalar se puede
 * leer como instalación incentivada.
 */
interface Textos {
  appTitulo: string;
  appTexto: string;
  lecturaTitulo: string;
  lecturaTexto: string;
  boton: string;
  otraOpcion: string;
}

const T: Record<Idioma, Textos> = {
  es: {
    appTitulo: "Descarga Arcana en Google Play",
    appTexto: "La app oficial: compras tus créditos con los medios de pago de tu país.",
    lecturaTitulo: "Lleva a Sibila contigo",
    lecturaTexto: "Esta lectura ya está en tu cuenta. En la app la tienes a un toque, junto a tu carta gratis de cada día.",
    boton: "Descargar en Google Play",
    otraOpcion: "¿No usas Google Play? Instala la versión web:",
  },
  en: {
    appTitulo: "Get Arcana on Google Play",
    appTexto: "The official app: buy your credits with your country's payment methods.",
    lecturaTitulo: "Take Sibila with you",
    lecturaTexto: "This reading is already saved in your account. In the app it's one tap away, next to your free card every day.",
    boton: "Get it on Google Play",
    otraOpcion: "Don't use Google Play? Install the web version:",
  },
  pt: {
    appTitulo: "Baixe a Arcana no Google Play",
    appTexto: "O app oficial: você compra seus créditos com os meios de pagamento do seu país.",
    lecturaTitulo: "Leve a Sibila com você",
    lecturaTexto: "Esta leitura já está na sua conta. No app ela fica a um toque, junto da sua carta grátis de cada dia.",
    boton: "Baixar no Google Play",
    otraOpcion: "Não usa o Google Play? Instale a versão web:",
  },
  fr: {
    appTitulo: "Télécharge Arcana sur Google Play",
    appTexto: "L'app officielle : tu achètes tes crédits avec les moyens de paiement de ton pays.",
    lecturaTitulo: "Emporte Sibila avec toi",
    lecturaTexto: "Cette lecture est déjà dans ton compte. Dans l'app, elle est à portée de doigt, avec ta carte gratuite de chaque jour.",
    boton: "Télécharger sur Google Play",
    otraOpcion: "Tu n'utilises pas Google Play ? Installe la version web :",
  },
  tr: {
    appTitulo: "Arcana'yı Google Play'den indir",
    appTexto: "Resmî uygulama: kredilerini ülkendeki ödeme yollarıyla alırsın.",
    lecturaTitulo: "Sibila hep yanında olsun",
    lecturaTexto: "Bu yorum hesabında kayıtlı. Uygulamada, her günkü ücretsiz kartınla birlikte bir dokunuş uzağında.",
    boton: "Google Play'den indir",
    otraOpcion: "Google Play kullanmıyor musun? Web sürümünü yükle:",
  },
  ar: {
    appTitulo: "حمّل Arcana من Google Play",
    appTexto: "التطبيق الرسمي: تشتري نقاطك بوسائل الدفع المتاحة في بلدك.",
    lecturaTitulo: "سيبيلا معك أينما كنت",
    lecturaTexto: "هذه القراءة محفوظة في حسابك. وفي التطبيق تجدها بلمسة واحدة، مع ورقتك المجانية كل يوم.",
    boton: "التنزيل من Google Play",
    otraOpcion: "لا تستخدم Google Play؟ ثبّت نسخة الويب:",
  },
  id: {
    appTitulo: "Unduh Arcana di Google Play",
    appTexto: "Aplikasi resmi: beli kreditmu dengan metode pembayaran di negaramu.",
    lecturaTitulo: "Bawa Sibila bersamamu",
    lecturaTexto: "Bacaan ini sudah tersimpan di akunmu. Di aplikasi, cukup sekali ketuk, bersama kartu gratismu setiap hari.",
    boton: "Unduh di Google Play",
    otraOpcion: "Tidak memakai Google Play? Pasang versi web:",
  },
  hi: {
    appTitulo: "Google Play से Arcana डाउनलोड करें",
    appTexto: "आधिकारिक ऐप: अपने देश के भुगतान तरीक़ों से क्रेडिट ख़रीदें।",
    lecturaTitulo: "सिबिला को अपने साथ रखें",
    lecturaTexto: "यह रीडिंग आपके खाते में सेव है। ऐप में यह बस एक टैप दूर है, आपके हर दिन के मुफ़्त कार्ड के साथ।",
    boton: "Google Play से डाउनलोड करें",
    otraOpcion: "Google Play इस्तेमाल नहीं करते? वेब वर्ज़न इंस्टॉल करें:",
  },
};

/** Capturas reales de la app (recortadas de marketing/play-store): las demás lenguas usan la de inglés. */
const CAPTURA: Partial<Record<Idioma, string>> = { es: "es", ar: "ar", hi: "hi" };

function IconoPlay() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0" fill="currentColor">
      <path d="M3.6 2.3c-.3.2-.5.6-.5 1.1v17.2c0 .5.2.9.5 1.1l9.6-9.7-9.6-9.7Zm10.7 8.6 2.7-2.7L5.4 1.6c-.3-.2-.7-.2-1 0l9.9 9.3Zm0 2.2-9.9 9.3c.3.2.7.2 1 0l11.6-6.6-2.7-2.7Zm6.3-2.9-2.6-1.5-3 3 3 3 2.6-1.5c.7-.4.7-1.6 0-2Z" />
    </svg>
  );
}

/** Tarjeta con la app en un teléfono y el botón de Google Play. */
export function TiendaPlay({ idioma, lugar }: { idioma: Idioma; lugar: Extract<BotonPlay, "app" | "lectura"> }) {
  const tx = T[idioma] ?? T.es;
  const [titulo, texto] = lugar === "app" ? [tx.appTitulo, tx.appTexto] : [tx.lecturaTitulo, tx.lecturaTexto];
  return (
    <section className="tarjeta overflow-hidden border-oro/50 bg-gradient-to-br from-violeta/25 via-violeta/5 to-oro/10">
      <div className="flex items-end gap-5 px-5 pt-6 sm:gap-10 sm:px-8">
        <div className="min-w-0 flex-1 space-y-2 self-center pb-5">
          <h2 className="font-display text-[1.7rem] font-semibold leading-tight text-oro-suave sm:text-4xl">{titulo}</h2>
          <p className="text-sm text-texto-suave sm:text-base">{texto}</p>
        </div>
        <div aria-hidden className="h-52 w-32 shrink-0 overflow-hidden rounded-t-[1.6rem] border-x-[5px] border-t-[5px] border-[#2f2549] bg-noche shadow-[0_-6px_50px_rgba(139,108,246,0.5)] sm:h-60 sm:w-40">
          {/* eslint-disable-next-line @next/next/no-img-element -- captura estática pequeña */}
          <img src={`/marca/play/${CAPTURA[idioma] ?? "en"}.webp`} alt="" width={380} height={662} loading="lazy" className="h-full w-full object-cover object-top" />
        </div>
      </div>
      <div className="border-t border-oro/20 bg-noche/70 p-4 sm:px-8">
        <EnlacePlay boton={lugar} className="boton boton-primario flex w-full items-center justify-center gap-2 py-3 text-lg">
          <IconoPlay />
          {tx.boton}
        </EnlacePlay>
      </div>
    </section>
  );
}

export function TextoOtraOpcion({ idioma }: { idioma: Idioma }) {
  return <p className="text-center text-sm text-texto-suave">{(T[idioma] ?? T.es).otraOpcion}</p>;
}
