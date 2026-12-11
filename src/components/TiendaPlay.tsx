import type { Idioma } from "@/lib/i18n/idiomas";
import { ENLACE_TIENDA_PLAY } from "@/lib/marca/play";

/**
 * Invitación a la app de Google Play para quien llega desde un país donde conviene comprar allí (PAISES_PLAY_PRIMERO):
 * en /app va antes que la instalación web; en /creditos, como alternativa a PayPal. En la app, Google cobra con los
 * medios de cada país (saldo del celular, tarjetas locales) y los créditos quedan en la misma cuenta.
 */
interface Textos {
  appTitulo: string;
  appTexto: string;
  boton: string;
  otraOpcion: string;
  creditosTitulo: string;
  creditosAndroid: string;
  creditosOtro: string;
  abrir: string;
}

const T: Record<Idioma, Textos> = {
  es: {
    appTitulo: "Descarga Arcana en Google Play",
    appTexto: "La app oficial: compras tus créditos con los medios de pago de tu país.",
    boton: "Descargar en Google Play",
    otraOpcion: "¿No usas Google Play? Instala la versión web:",
    creditosTitulo: "¿PayPal no funciona en tu país?",
    creditosAndroid: "Compra tus créditos en la app de Arcana en Google Play: saldo del celular, tarjetas locales y los medios de tu país. Entra con la misma cuenta y tus créditos aparecen aquí también.",
    creditosOtro: "En tu celular Android, abre la app de Arcana en Google Play y compra con los medios de tu país. Entra con la misma cuenta y tus créditos aparecen aquí también.",
    abrir: "Abrir en Google Play",
  },
  en: {
    appTitulo: "Get Arcana on Google Play",
    appTexto: "The official app: buy your credits with your country's payment methods.",
    boton: "Get it on Google Play",
    otraOpcion: "Don't use Google Play? Install the web version:",
    creditosTitulo: "PayPal doesn't work in your country?",
    creditosAndroid: "Buy your credits in the Arcana app on Google Play: mobile balance, local cards and your country's payment methods. Sign in with the same account and your credits show up here too.",
    creditosOtro: "On your Android phone, open the Arcana app on Google Play and pay with your country's methods. Sign in with the same account and your credits show up here too.",
    abrir: "Open Google Play",
  },
  pt: {
    appTitulo: "Baixe a Arcana no Google Play",
    appTexto: "O app oficial: você compra seus créditos com os meios de pagamento do seu país.",
    boton: "Baixar no Google Play",
    otraOpcion: "Não usa o Google Play? Instale a versão web:",
    creditosTitulo: "O PayPal não funciona no seu país?",
    creditosAndroid: "Compre seus créditos no app Arcana do Google Play: saldo do celular, cartões locais e os meios do seu país. Entre com a mesma conta e seus créditos aparecem aqui também.",
    creditosOtro: "No seu celular Android, abra o app Arcana no Google Play e pague com os meios do seu país. Entre com a mesma conta e seus créditos aparecem aqui também.",
    abrir: "Abrir no Google Play",
  },
  fr: {
    appTitulo: "Télécharge Arcana sur Google Play",
    appTexto: "L'app officielle : tu achètes tes crédits avec les moyens de paiement de ton pays.",
    boton: "Télécharger sur Google Play",
    otraOpcion: "Tu n'utilises pas Google Play ? Installe la version web :",
    creditosTitulo: "PayPal ne fonctionne pas dans ton pays ?",
    creditosAndroid: "Achète tes crédits dans l'app Arcana sur Google Play : crédit mobile, cartes locales et moyens de ton pays. Connecte-toi avec le même compte et tes crédits apparaissent aussi ici.",
    creditosOtro: "Sur ton téléphone Android, ouvre l'app Arcana sur Google Play et paie avec les moyens de ton pays. Connecte-toi avec le même compte et tes crédits apparaissent aussi ici.",
    abrir: "Ouvrir Google Play",
  },
  tr: {
    appTitulo: "Arcana'yı Google Play'den indir",
    appTexto: "Resmî uygulama: kredilerini ülkendeki ödeme yollarıyla alırsın.",
    boton: "Google Play'den indir",
    otraOpcion: "Google Play kullanmıyor musun? Web sürümünü yükle:",
    creditosTitulo: "PayPal ülkende çalışmıyor mu?",
    creditosAndroid: "Kredilerini Google Play'deki Arcana uygulamasından al: telefon bakiyesi, yerel kartlar ve ülkendeki ödeme yolları. Aynı hesapla gir, krediler burada da görünür.",
    creditosOtro: "Android telefonunda Google Play'deki Arcana uygulamasını aç ve ülkendeki yollarla öde. Aynı hesapla gir, krediler burada da görünür.",
    abrir: "Google Play'i aç",
  },
  ar: {
    appTitulo: "حمّل Arcana من Google Play",
    appTexto: "التطبيق الرسمي: تشتري نقاطك بوسائل الدفع المتاحة في بلدك.",
    boton: "التنزيل من Google Play",
    otraOpcion: "لا تستخدم Google Play؟ ثبّت نسخة الويب:",
    creditosTitulo: "PayPal لا يعمل في بلدك؟",
    creditosAndroid: "اشترِ نقاطك من تطبيق Arcana على Google Play: رصيد الهاتف والبطاقات المحلية ووسائل الدفع في بلدك. ادخل بالحساب نفسه وستظهر نقاطك هنا أيضًا.",
    creditosOtro: "افتح تطبيق Arcana على Google Play من هاتفك الأندرويد وادفع بوسائل الدفع في بلدك. ادخل بالحساب نفسه وستظهر نقاطك هنا أيضًا.",
    abrir: "افتح Google Play",
  },
  id: {
    appTitulo: "Unduh Arcana di Google Play",
    appTexto: "Aplikasi resmi: beli kreditmu dengan metode pembayaran di negaramu.",
    boton: "Unduh di Google Play",
    otraOpcion: "Tidak memakai Google Play? Pasang versi web:",
    creditosTitulo: "PayPal tidak berfungsi di negaramu?",
    creditosAndroid: "Beli kreditmu di aplikasi Arcana di Google Play: pulsa, kartu lokal, dan metode pembayaran di negaramu. Masuk dengan akun yang sama dan kreditmu juga muncul di sini.",
    creditosOtro: "Di ponsel Android-mu, buka aplikasi Arcana di Google Play dan bayar dengan metode di negaramu. Masuk dengan akun yang sama dan kreditmu juga muncul di sini.",
    abrir: "Buka Google Play",
  },
  hi: {
    appTitulo: "Google Play से Arcana डाउनलोड करें",
    appTexto: "आधिकारिक ऐप: अपने देश के भुगतान तरीक़ों से क्रेडिट ख़रीदें।",
    boton: "Google Play से डाउनलोड करें",
    otraOpcion: "Google Play इस्तेमाल नहीं करते? वेब वर्ज़न इंस्टॉल करें:",
    creditosTitulo: "आपके देश में PayPal नहीं चलता?",
    creditosAndroid: "Google Play पर Arcana ऐप से क्रेडिट ख़रीदें: UPI, मोबाइल बैलेंस, लोकल कार्ड। उसी खाते से लॉग इन करें, क्रेडिट यहाँ भी दिखेंगे।",
    creditosOtro: "अपने Android फ़ोन पर Google Play में Arcana ऐप खोलें और अपने देश के तरीक़ों से भुगतान करें। उसी खाते से लॉग इन करें, क्रेडिट यहाँ भी दिखेंगे।",
    abrir: "Google Play खोलें",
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

/** Aviso de /creditos en la web: comprar en la app de Google Play cuando PayPal no sirve en el país. */
export function TiendaPlayCreditos({ idioma, android }: { idioma: Idioma; android: boolean }) {
  const tx = T[idioma] ?? T.es;
  return (
    <div className="tarjeta flex flex-wrap items-center gap-4 border-oro/50 p-5">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold text-oro-suave">{tx.creditosTitulo}</p>
        <p className="text-sm text-texto-suave">{android ? tx.creditosAndroid : tx.creditosOtro}</p>
      </div>
      <a href={ENLACE_TIENDA_PLAY} className="boton boton-primario inline-flex items-center gap-2" rel="noopener">
        <IconoPlay />
        {tx.abrir}
      </a>
    </div>
  );
}
