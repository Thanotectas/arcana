"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n/cliente";
import { accionCompraRapida, accionCompraSuelta } from "@/lib/pagos/acciones";
import { conPrecio, estrellaEn, TEXTOS_SUELTA } from "@/lib/pagos/suelta-textos";
import { EnlacePlay } from "./EnlacePlay";
import type { Idioma } from "@/lib/i18n/idiomas";

interface Oferta {
  precio: string;
  paypal: boolean;
  play: boolean;
  /** Precio de la lectura suelta, si a esta persona se le ofrece (primera compra, prueba encendida). */
  suelta?: string | null;
}

const TEXTOS: Record<Idioma, { titulo: string; texto: string; boton: string; invitar: string; rapido: string; rapidoNota: string; app: string; appInvitar: string }> = {
  es: { titulo: "Sibila tiene más para decirte", texto: "Se terminaron tus créditos, pero tu lectura te está esperando. Con el paquete más pequeño —por menos de lo que cuesta un café— la sigues ahora mismo.", boton: "Ver los paquetes", invitar: "¿Prefieres no pagar? Invita a alguien y los dos ganan créditos", rapido: "Seguir ahora · 5 créditos", rapidoNota: "Pago seguro en un minuto. En tu primera compra, 2 créditos más de regalo.", app: "Se terminaron tus créditos por ahora. Tu carta del día sigue siendo gratis, y si invitas a alguien, los dos ganan créditos.", appInvitar: "Invitar a alguien" },
  en: { titulo: "Sibila has more to tell you", texto: "You've run out of credits, but your reading is waiting for you. With the smallest pack — for less than a cup of coffee — you can continue right now.", boton: "See the packs", invitar: "Rather not pay? Invite someone and you both earn credits", rapido: "Continue now · 5 credits", rapidoNota: "Secure payment in one minute. On your first purchase, 2 extra credits as a gift.", app: "You're out of credits for now. Your daily card is still free, and if you invite someone, you both earn credits.", appInvitar: "Invite someone" },
  pt: { titulo: "A Sibila tem mais para te dizer", texto: "Seus créditos acabaram, mas sua leitura está te esperando. Com o pacote menor — por menos do que custa um café — você continua agora mesmo.", boton: "Ver os pacotes", invitar: "Prefere não pagar? Convide alguém e os dois ganham créditos", rapido: "Continuar agora · 5 créditos", rapidoNota: "Pagamento seguro em um minuto. Na primeira compra, 2 créditos de presente.", app: "Seus créditos acabaram por enquanto. Sua carta do dia continua grátis, e se você convidar alguém, os dois ganham créditos.", appInvitar: "Convidar alguém" },
  fr: { titulo: "Sibila a encore beaucoup à te dire", texto: "Tu n'as plus de crédits, mais ta lecture t'attend. Avec le plus petit pack — pour moins qu'un café — tu continues tout de suite.", boton: "Voir les packs", invitar: "Tu préfères ne pas payer ? Invite quelqu'un et vous gagnez tous les deux des crédits", rapido: "Continuer maintenant · 5 crédits", rapidoNota: "Paiement sécurisé en une minute. Pour ton premier achat, 2 crédits offerts.", app: "Tu n'as plus de crédits pour le moment. Ta carte du jour reste gratuite, et si tu invites quelqu'un, vous gagnez tous les deux des crédits.", appInvitar: "Inviter quelqu'un" },
  tr: { titulo: "Sibila'nın sana söyleyecekleri bitmedi", texto: "Kredin bitti ama falın seni bekliyor. En küçük paketle — bir kahveden daha ucuza — hemen devam edebilirsin.", boton: "Paketlere bak", invitar: "Ödemek istemiyor musun? Birini davet et, ikiniz de kredi kazanın", rapido: "Şimdi devam et · 5 kredi", rapidoNota: "Bir dakikada güvenli ödeme. İlk alışverişinde 2 kredi hediye.", app: "Kredin şimdilik bitti. Günün kartı yine ücretsiz; birini davet edersen ikiniz de kredi kazanırsınız.", appInvitar: "Birini davet et" },
  ar: { titulo: "لدى سيبيلا المزيد لتقوله لك", texto: "نفدت نقاطك، لكن قراءتك بانتظارك. مع أصغر باقة — بأقل من ثمن فنجان قهوة — تكمل الآن.", boton: "عرض الباقات", invitar: "لا تريد الدفع؟ ادعُ شخصًا وتربحان النقاط معًا", rapido: "أكمل الآن · 5 نقاط", rapidoNota: "دفع آمن في دقيقة. في أول شراء، نقطتان إضافيتان هدية.", app: "نفدت النقاط حاليًا. ورقة اليوم ما زالت مجانية، وعند دعوة شخص آخر يحصل الطرفان على نقاط.", appInvitar: "دعوة شخص" },
  id: { titulo: "Sibila masih punya banyak untuk dikatakan", texto: "Kreditmu habis, tapi bacaanmu menunggumu. Dengan paket terkecil — lebih murah dari secangkir kopi — kamu bisa lanjut sekarang juga.", boton: "Lihat paket", invitar: "Tidak mau bayar? Undang seseorang dan kalian berdua dapat kredit", rapido: "Lanjut sekarang · 5 kredit", rapidoNota: "Pembayaran aman dalam satu menit. Di pembelian pertama, bonus 2 kredit.", app: "Kreditmu habis untuk saat ini. Kartu harianmu tetap gratis, dan kalau kamu mengundang seseorang, kalian berdua dapat kredit.", appInvitar: "Undang seseorang" },
  hi: { titulo: "सिबिला के पास आपके लिए और भी बहुत कुछ है", texto: "आपके क्रेडिट ख़त्म हो गए, पर आपकी रीडिंग आपका इंतज़ार कर रही है। सबसे छोटे पैक से — एक कप कॉफ़ी से भी कम में — आप अभी आगे बढ़ सकते हैं।", boton: "पैक देखें", invitar: "पैसे नहीं देना चाहते? किसी को आमंत्रित करें, दोनों को क्रेडिट मिलेंगे", rapido: "अभी जारी रखें · 5 क्रेडिट", rapidoNota: "एक मिनट में सुरक्षित भुगतान। पहली ख़रीद पर 2 क्रेडिट उपहार में।", app: "अभी के लिए क्रेडिट ख़त्म हो गए हैं। आज का कार्ड अब भी मुफ़्त है, और किसी को आमंत्रित करने पर दोनों को क्रेडिट मिलते हैं।", appInvitar: "किसी को आमंत्रित करें" },
};

/**
 * ¿Dónde está abierta? «web»; «play»: la app de Google Play con su tienda (se recarga con Google Play en /creditos);
 * «app»: la app sin tienda. Lo marca el layout en <html data-plataforma data-compras-play>.
 */
const sinCambios = () => () => undefined;
const modo = () => {
  const d = document.documentElement.dataset;
  return d.plataforma !== "android" ? "web" : d.comprasPlay === "1" ? "play" : "app";
};

/** En lugar del error «sin créditos»: una invitación cálida a seguir la lectura (paquetes o invitar a alguien). */
export function InvitacionCreditos() {
  const { idioma, t: dic } = useT();
  const [oferta, setOferta] = useState<Oferta | null>(null);
  const t = TEXTOS[idioma] ?? TEXTOS.es;
  // En la app de Google Play no se ofrecen pagos externos (política de facturación de Play): los paquetes se compran
  // con Google Play en /creditos, o, sin tienda de Play, solo queda lo gratis e invitar.
  const m = useSyncExternalStore(sinCambios, modo, () => "web");
  const app = m === "app";
  const suelta = m === "web" ? (oferta?.suelta ?? null) : null;
  const s = TEXTOS_SUELTA[idioma] ?? TEXTOS_SUELTA.es;
  const estrella = suelta ? estrellaEn(idioma, location.pathname) : null;
  // Embudo de compra: cuántas personas ven esta invitación (una vez por montaje). La respuesta trae el precio que se va
  // a cobrar y si Google Play sirve en su país: antes el botón salía directo a PayPal sin decir precio ni otra opción.
  useEffect(() => {
    fetch("/api/evento-compra", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ evento: "vio_invitacion", via: location.pathname }), keepalive: true })
      .then((r) => r.json())
      .then((d: { oferta?: Oferta | null }) => setOferta(d.oferta ?? null))
      .catch(() => undefined);
  }, []);
  return (
    <div role="status" className="tarjeta space-y-3 border-oro/50 bg-oro/5 p-5">
      <p className="flex items-center gap-2 font-display text-2xl text-oro-suave [font-variant-numeric:lining-nums]">
        <Sparkles className="h-5 w-5 shrink-0" aria-hidden /> {suelta ? conPrecio((estrella ?? s).titulo, suelta) : t.titulo}
      </p>
      <p className="text-sm">{app ? t.app : suelta ? (estrella ?? s).texto : t.texto}</p>
      {suelta && (
        <form action={accionCompraSuelta} className="space-y-1.5">
          <input type="hidden" name="ruta" value={estrella && location.pathname.endsWith("/inicio") ? estrella.ruta : location.pathname + location.search} />
          <button type="submit" className="boton boton-primario w-full sm:w-auto">{conPrecio(s.boton, suelta)}</button>
          <p className="text-xs text-texto-suave">{s.nota}</p>
          {oferta?.paypal && <p className="text-xs text-texto-suave">{dic.persuasion.pagoSeguroUSD}</p>}
        </form>
      )}
      {suelta && oferta && (
        <form action={accionCompraRapida}>
          <button type="submit" className="boton boton-secundario px-4 py-2 text-sm">{conPrecio(s.paquete, oferta.precio)}</button>
        </form>
      )}
      {m === "web" && !suelta && (
        <form action={accionCompraRapida} className="space-y-1.5">
          <button type="submit" className="boton boton-primario w-full sm:w-auto">
            {t.rapido}
            {oferta && <> · <bdi>{oferta.precio}</bdi></>}
          </button>
          <p className="text-xs text-texto-suave">{t.rapidoNota}</p>
          {oferta?.paypal && <p className="text-xs text-texto-suave">{dic.persuasion.pagoSeguroUSD}</p>}
        </form>
      )}
      {m === "web" && oferta?.play && (
        <div className="space-y-2 border-t border-borde pt-3">
          <p className="text-xs text-texto-suave">{dic.creditos.internacional.playAlternativa}</p>
          <EnlacePlay boton="invitacion" nuevaPestana className="boton boton-secundario px-4 py-2 text-sm">
            {dic.creditos.internacional.playBoton}
          </EnlacePlay>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        {m === "web" && <Link href="/creditos" className="text-sm underline">{t.boton}</Link>}
        {m === "play" && <Link href="/creditos" className="boton boton-primario text-sm">{t.boton}</Link>}
        <Link href="/invitar" className={app ? "boton boton-primario text-sm" : "text-sm text-texto-suave underline hover:text-texto"}>{app ? t.appInvitar : t.invitar}</Link>
      </div>
    </div>
  );
}
