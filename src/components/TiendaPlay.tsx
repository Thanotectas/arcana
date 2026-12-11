import type { Idioma } from "@/lib/i18n/idiomas";
import { ENLACE_TIENDA_PLAY } from "@/lib/marca/play";

/**
 * Invitación a la app de Google Play para quien llega desde un país donde conviene comprar allí (PAISES_PLAY_PRIMERO):
 * en /app va antes que la instalación web. (En /creditos, la alternativa a PayPal ya la muestra la página misma.) En la
 * app, Google cobra con los medios de cada país (saldo del celular, tarjetas locales) y los créditos quedan en la misma cuenta.
 */
interface Textos {
  appTitulo: string;
  appTexto: string;
  boton: string;
  otraOpcion: string;
}

const T: Record<Idioma, Textos> = {
  es: {
    appTitulo: "Descarga Arcana en Google Play",
    appTexto: "La app oficial: compras tus créditos con los medios de pago de tu país.",
    boton: "Descargar en Google Play",
    otraOpcion: "¿No usas Google Play? Instala la versión web:",
  },
  en: {
    appTitulo: "Get Arcana on Google Play",
    appTexto: "The official app: buy your credits with your country's payment methods.",
    boton: "Get it on Google Play",
    otraOpcion: "Don't use Google Play? Install the web version:",
  },
  pt: {
    appTitulo: "Baixe a Arcana no Google Play",
    appTexto: "O app oficial: você compra seus créditos com os meios de pagamento do seu país.",
    boton: "Baixar no Google Play",
    otraOpcion: "Não usa o Google Play? Instale a versão web:",
  },
  fr: {
    appTitulo: "Télécharge Arcana sur Google Play",
    appTexto: "L'app officielle : tu achètes tes crédits avec les moyens de paiement de ton pays.",
    boton: "Télécharger sur Google Play",
    otraOpcion: "Tu n'utilises pas Google Play ? Installe la version web :",
  },
  tr: {
    appTitulo: "Arcana'yı Google Play'den indir",
    appTexto: "Resmî uygulama: kredilerini ülkendeki ödeme yollarıyla alırsın.",
    boton: "Google Play'den indir",
    otraOpcion: "Google Play kullanmıyor musun? Web sürümünü yükle:",
  },
  ar: {
    appTitulo: "حمّل Arcana من Google Play",
    appTexto: "التطبيق الرسمي: تشتري نقاطك بوسائل الدفع المتاحة في بلدك.",
    boton: "التنزيل من Google Play",
    otraOpcion: "لا تستخدم Google Play؟ ثبّت نسخة الويب:",
  },
  id: {
    appTitulo: "Unduh Arcana di Google Play",
    appTexto: "Aplikasi resmi: beli kreditmu dengan metode pembayaran di negaramu.",
    boton: "Unduh di Google Play",
    otraOpcion: "Tidak memakai Google Play? Pasang versi web:",
  },
  hi: {
    appTitulo: "Google Play से Arcana डाउनलोड करें",
    appTexto: "आधिकारिक ऐप: अपने देश के भुगतान तरीक़ों से क्रेडिट ख़रीदें।",
    boton: "Google Play से डाउनलोड करें",
    otraOpcion: "Google Play इस्तेमाल नहीं करते? वेब वर्ज़न इंस्टॉल करें:",
  },
};

function IconoPlay() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0" fill="currentColor">
      <path d="M3.6 2.3c-.3.2-.5.6-.5 1.1v17.2c0 .5.2.9.5 1.1l9.6-9.7-9.6-9.7Zm10.7 8.6 2.7-2.7L5.4 1.6c-.3-.2-.7-.2-1 0l9.9 9.3Zm0 2.2-9.9 9.3c.3.2.7.2 1 0l11.6-6.6-2.7-2.7Zm6.3-2.9-2.6-1.5-3 3 3 3 2.6-1.5c.7-.4.7-1.6 0-2Z" />
    </svg>
  );
}

/** Tarjeta de /app: la app de Google Play va primero y debajo la instalación web. */
export function TiendaPlayApp({ idioma }: { idioma: Idioma }) {
  const tx = T[idioma] ?? T.es;
  return (
    <div className="tarjeta space-y-3 border-oro/50 p-6 text-center">
      <p className="font-display text-2xl">{tx.appTitulo}</p>
      <p className="text-sm text-texto-suave">{tx.appTexto}</p>
      <a href={ENLACE_TIENDA_PLAY} className="boton boton-primario flex w-full items-center justify-center gap-2 py-3 text-lg" rel="noopener">
        <IconoPlay />
        {tx.boton}
      </a>
    </div>
  );
}

export function TextoOtraOpcion({ idioma }: { idioma: Idioma }) {
  return <p className="text-center text-sm text-texto-suave">{(T[idioma] ?? T.es).otraOpcion}</p>;
}
