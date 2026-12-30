import type { Idioma } from "@/lib/i18n/idiomas";

interface TextosSuelta {
  /** Con {precio}. */
  titulo: string;
  texto: string;
  boton: string;
  nota: string;
  /** La otra opción de la invitación: el paquete Inicial con el regalo de la primera compra (5 + 2), con {precio}. */
  paquete: string;
  /** Nombre en /creditos, en la cuenta y en la página de vuelta del pago. */
  nombre: string;
  comprar: string;
  volver: string;
}

/** Textos de la lectura suelta (primera compra). «Hasta 5 créditos» = PAQUETE_SUELTA.creditos + BONO_PRIMERA_COMPRA. */
export const TEXTOS_SUELTA: Record<Idioma, TextosSuelta> = {
  es: { titulo: "Tu lectura, por {precio}", texto: "No necesitas un paquete. Con un solo pago te alcanza para cualquier lectura de hasta 5 créditos, y Sibila te la lee completa ahora mismo.", boton: "Leerla ahora · {precio}", nota: "Solo en tu primera compra. Un pago, sin suscripción.", paquete: "O 7 créditos por {precio}", nombre: "Una lectura completa", comprar: "Comprar mi lectura", volver: "Volver a mi lectura" },
  en: { titulo: "Your reading, for {precio}", texto: "You don't need a pack. One payment covers any reading of up to 5 credits, and Sibila reads it for you in full right now.", boton: "Read it now · {precio}", nota: "First purchase only. One payment, no subscription.", paquete: "Or 7 credits for {precio}", nombre: "One complete reading", comprar: "Buy my reading", volver: "Back to my reading" },
  pt: { titulo: "Sua leitura, por {precio}", texto: "Você não precisa de um pacote. Com um único pagamento dá para qualquer leitura de até 5 créditos, e a Sibila lê tudo para você agora mesmo.", boton: "Ler agora · {precio}", nota: "Só na sua primeira compra. Um pagamento, sem assinatura.", paquete: "Ou 7 créditos por {precio}", nombre: "Uma leitura completa", comprar: "Comprar minha leitura", volver: "Voltar à minha leitura" },
  fr: { titulo: "Ta lecture, pour {precio}", texto: "Pas besoin d'un pack. Un seul paiement couvre n'importe quelle lecture jusqu'à 5 crédits, et Sibila te la lit en entier tout de suite.", boton: "La lire maintenant · {precio}", nota: "Uniquement pour ton premier achat. Un paiement, sans abonnement.", paquete: "Ou 7 crédits pour {precio}", nombre: "Une lecture complète", comprar: "Acheter ma lecture", volver: "Revenir à ma lecture" },
  tr: { titulo: "Falın, {precio}", texto: "Pakete ihtiyacın yok. Tek ödeme 5 krediye kadar istediğin fala yeter; Sibila onu şimdi baştan sona okur.", boton: "Şimdi oku · {precio}", nota: "Yalnızca ilk alışverişinde. Tek ödeme, abonelik yok.", paquete: "Ya da 7 kredi, {precio}", nombre: "Tek bir tam fal", comprar: "Falımı satın al", volver: "Falıma dön" },
  ar: { titulo: "قراءتك مقابل {precio}", texto: "لا حاجة إلى باقة. دفعة واحدة تكفي لأي قراءة حتى 5 نقاط، وتقرؤها لك سيبيلا كاملة الآن.", boton: "القراءة الآن · {precio}", nota: "لأول عملية شراء فقط. دفعة واحدة، دون اشتراك.", paquete: "أو 7 نقاط مقابل {precio}", nombre: "قراءة كاملة واحدة", comprar: "شراء قراءتي", volver: "العودة إلى قراءتي" },
  id: { titulo: "Bacaanmu, {precio}", texto: "Tidak perlu paket. Satu pembayaran cukup untuk bacaan apa pun hingga 5 kredit, dan Sibila membacakannya lengkap sekarang juga.", boton: "Baca sekarang · {precio}", nota: "Hanya untuk pembelian pertamamu. Sekali bayar, tanpa langganan.", paquete: "Atau 7 kredit seharga {precio}", nombre: "Satu bacaan lengkap", comprar: "Beli bacaanku", volver: "Kembali ke bacaanku" },
  hi: { titulo: "आपकी रीडिंग, {precio} में", texto: "पैक की ज़रूरत नहीं। एक ही भुगतान 5 क्रेडिट तक की किसी भी रीडिंग के लिए काफ़ी है, और सिबिला उसे अभी पूरा पढ़कर सुनाती है।", boton: "अभी पढ़ें · {precio}", nota: "सिर्फ़ आपकी पहली ख़रीद पर। एक भुगतान, कोई सब्सक्रिप्शन नहीं।", paquete: "या {precio} में 7 क्रेडिट", nombre: "एक पूरी रीडिंग", comprar: "मेरी रीडिंग ख़रीदें", volver: "मेरी रीडिंग पर वापस" },
};

/**
 * La lectura estrella de cada mercado: la que se ofrece por su nombre en /inicio, en /creditos y en su propia página. En las
 * demás páginas se ofrece la lectura que la persona estaba haciendo. En árabe es el nombre (17 de las 36 personas que se
 * quedaron cortas estaban ahí); en español no hay una favorita clara y va la carta astral, que vale los 5 créditos.
 */
export const ESTRELLA_SUELTA: Partial<Record<Idioma, { pagina: string; ruta: string; titulo: string; nombre: string; texto: string }>> = {
  ar: { pagina: "/abjad", ruta: "/abjad#completa", titulo: "القراءة الكاملة لاسمك مقابل {precio}", nombre: "القراءة الكاملة لاسمك", texto: "حروف اسمك وعدده وعناصره، وما تقوله عن الحب والعمل. دفعة واحدة، دون باقة، وتصلح أيضًا لأي قراءة أخرى حتى 5 نقاط." },
  es: { pagina: "/carta-astral", ruta: "/carta-astral", titulo: "Tu carta astral completa, por {precio}", nombre: "Tu carta astral completa", texto: "Tu Sol, tu Luna y tus planetas, y lo que dicen de ti, leídos por Sibila. Un solo pago, sin paquete, y también te sirve para cualquier otra lectura de hasta 5 créditos." },
};

/** ¿En esta página se ofrece la lectura estrella del mercado o la que la persona estaba haciendo? */
export function estrellaEn(idioma: Idioma, ruta: string) {
  const e = ESTRELLA_SUELTA[idioma];
  const limpia = ruta.replace(/^\/(?:es|en|pt|fr|tr|ar|id|hi)(?=\/|$)/, "") || "/";
  return e && ["/inicio", "/creditos", e.pagina].includes(limpia) ? e : null;
}

/** Pone el precio en el texto, aislado para que «$0.99 USD» no se desordene dentro del árabe. */
export const conPrecio = (texto: string, precio: string) => texto.replace("{precio}", `\u2068${precio}\u2069`);
