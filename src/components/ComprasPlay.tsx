"use client";

import { useCallback, useEffect, useState } from "react";
import { useT } from "@/lib/i18n/cliente";
import type { Idioma } from "@/lib/i18n/idiomas";
import { seNotaSuelta } from "@/lib/pagos/suelta-reglas";

/**
 * Compra de créditos dentro de la app de Google Play (Trusted Web Activity con Play Billing). Los precios los pone
 * Google en la moneda de cada país (Digital Goods API) y el pago se hace con su hoja de pago (Payment Request API):
 * UPI en la India, saldo del celular en el Golfo, tarjetas, tarjetas de regalo… Cada compra se verifica y acredita en
 * el servidor (/api/pagos/play). Al abrir, se reintentan las compras que quedaron sin acreditar.
 */
const SERVICIO_PLAY = "https://play.google.com/billing";

interface Paquete {
  sku: string;
  creditos: number;
  nombre: string;
}

/** La lectura suelta, si a esta persona le toca (primera compra). «inicial» es el producto con el que se compara el precio. */
interface Suelta {
  sku: string;
  inicial: string;
  nombre: string;
  texto: string;
  comprar: string;
}

interface DetalleItem {
  itemId: string;
  price: { currency: string; value: string };
}
interface ServicioDigital {
  getDetails(ids: string[]): Promise<DetalleItem[]>;
  listPurchases(): Promise<{ itemId: string; purchaseToken: string }[]>;
}
type VentanaPlay = Window & { getDigitalGoodsService?: (servicio: string) => Promise<ServicioDigital | null> };

const T: Record<Idioma, { titulo: string; nota: string; comprar: string; comprando: string; listo: (n: number) => string; pendiente: string; error: string; noDisponible: string; creditos: string }> = {
  es: { titulo: "Recarga tus créditos", nota: "Pagas con Google Play: tarjeta, saldo del celular, tarjetas de regalo o los medios de tu país.", comprar: "Comprar", comprando: "Procesando…", listo: (n) => `¡Listo! Se sumaron ${n} créditos a tu cuenta ✨`, pendiente: "Tu pago está pendiente en Google Play. Los créditos se suman apenas se confirme.", error: "No se pudo completar la compra. Si Google Play te cobró, los créditos se suman solos al volver a abrir esta página.", noDisponible: "Actualiza la app de Arcana desde Google Play para comprar créditos aquí.", creditos: "créditos" },
  en: { titulo: "Top up your credits", nota: "You pay with Google Play: card, mobile balance, gift cards or your country's payment methods.", comprar: "Buy", comprando: "Processing…", listo: (n) => `Done! ${n} credits were added to your account ✨`, pendiente: "Your payment is pending in Google Play. Credits are added as soon as it's confirmed.", error: "The purchase couldn't be completed. If Google Play charged you, the credits are added automatically when you reopen this page.", noDisponible: "Update the Arcana app from Google Play to buy credits here.", creditos: "credits" },
  pt: { titulo: "Recarregue seus créditos", nota: "Você paga com o Google Play: cartão, saldo do celular, cartões-presente ou os meios do seu país.", comprar: "Comprar", comprando: "Processando…", listo: (n) => `Pronto! ${n} créditos foram somados à sua conta ✨`, pendiente: "Seu pagamento está pendente no Google Play. Os créditos entram assim que for confirmado.", error: "Não foi possível concluir a compra. Se o Google Play cobrou, os créditos entram sozinhos ao reabrir esta página.", noDisponible: "Atualize o app Arcana no Google Play para comprar créditos aqui.", creditos: "créditos" },
  fr: { titulo: "Recharge tes crédits", nota: "Tu paies avec Google Play : carte, crédit mobile, cartes cadeaux ou les moyens de ton pays.", comprar: "Acheter", comprando: "Traitement…", listo: (n) => `C'est fait ! ${n} crédits ont été ajoutés à ton compte ✨`, pendiente: "Ton paiement est en attente sur Google Play. Les crédits s'ajoutent dès qu'il est confirmé.", error: "L'achat n'a pas pu aboutir. Si Google Play t'a débité, les crédits s'ajoutent tout seuls en rouvrant cette page.", noDisponible: "Mets à jour l'app Arcana sur Google Play pour acheter des crédits ici.", creditos: "crédits" },
  tr: { titulo: "Kredi yükle", nota: "Google Play ile ödersin: kart, telefon bakiyesi, hediye kartları ya da ülkendeki ödeme yolları.", comprar: "Satın al", comprando: "İşleniyor…", listo: (n) => `Tamam! Hesabına ${n} kredi eklendi ✨`, pendiente: "Ödemen Google Play'de beklemede. Onaylanınca krediler eklenir.", error: "Satın alma tamamlanamadı. Google Play ücret aldıysa, bu sayfayı yeniden açınca krediler kendiliğinden eklenir.", noDisponible: "Buradan kredi almak için Arcana uygulamasını Google Play'den güncelle.", creditos: "kredi" },
  ar: { titulo: "اشحن نقاطك", nota: "تدفع عبر Google Play: بالبطاقة أو رصيد الهاتف أو بطاقات الهدايا أو وسائل الدفع في بلدك.", comprar: "شراء", comprando: "جارٍ التنفيذ…", listo: (n) => `تم! أُضيفت ${n} نقاط إلى حسابك ✨`, pendiente: "دفعتك قيد الانتظار في Google Play. تُضاف النقاط فور تأكيدها.", error: "تعذّر إتمام الشراء. إن خصم Google Play المبلغ، تُضاف النقاط تلقائيًا عند فتح هذه الصفحة من جديد.", noDisponible: "حدّث تطبيق أركانا من Google Play لشراء النقاط هنا.", creditos: "نقاط" },
  id: { titulo: "Isi ulang kreditmu", nota: "Kamu membayar dengan Google Play: kartu, pulsa, kartu hadiah, atau metode pembayaran di negaramu.", comprar: "Beli", comprando: "Memproses…", listo: (n) => `Selesai! ${n} kredit ditambahkan ke akunmu ✨`, pendiente: "Pembayaranmu masih tertunda di Google Play. Kredit masuk begitu dikonfirmasi.", error: "Pembelian tidak dapat diselesaikan. Jika Google Play menagihmu, kredit masuk otomatis saat membuka halaman ini lagi.", noDisponible: "Perbarui aplikasi Arcana dari Google Play untuk membeli kredit di sini.", creditos: "kredit" },
  hi: { titulo: "अपने क्रेडिट रिचार्ज करें", nota: "भुगतान Google Play से: UPI, कार्ड, मोबाइल बैलेंस या गिफ़्ट कार्ड।", comprar: "ख़रीदें", comprando: "प्रोसेस हो रहा है…", listo: (n) => `हो गया! आपके खाते में ${n} क्रेडिट जुड़ गए ✨`, pendiente: "आपका भुगतान Google Play में लंबित है। पुष्टि होते ही क्रेडिट जुड़ जाएँगे।", error: "ख़रीद पूरी नहीं हो सकी। अगर Google Play ने पैसे काटे हैं, तो यह पेज फिर खोलते ही क्रेडिट अपने-आप जुड़ जाएँगे।", noDisponible: "यहाँ क्रेडिट ख़रीदने के लिए Google Play से Arcana ऐप अपडेट करें।", creditos: "क्रेडिट" },
};

async function acreditar(sku: string, token: string) {
  const r = await fetch("/api/pagos/play", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sku, token }) });
  const d = (await r.json().catch(() => ({}))) as { ok?: boolean; creditos?: number; motivo?: string };
  return { ok: Boolean(d.ok), creditos: d.creditos ?? 0, pendiente: r.status === 202 };
}

/** Mide la tarjeta de la lectura suelta en la app. Si falla, no pasa nada. */
const medirSuelta = (evento: "suelta_app_vista" | "suelta_app_toque") =>
  void fetch("/api/evento-compra", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ evento }), keepalive: true }).catch(() => undefined);

/**
 * El precio de la lectura suelta que Google tiene para este país, o null si el producto no existe todavía o si el paquete
 * Inicial cuesta casi lo mismo. Se pide aparte: si Google no lo conoce, los paquetes se siguen vendiendo igual.
 */
async function precioSuelta(s: ServicioDigital, suelta: Suelta, detalles: DetalleItem[]) {
  try {
    const mio = (await s.getDetails([suelta.sku])).find((d) => d.itemId === suelta.sku)?.price;
    const inicial = detalles.find((d) => d.itemId === suelta.inicial)?.price;
    if (!mio || !inicial || mio.currency !== inicial.currency) return null;
    return seNotaSuelta(Number(mio.value), Number(inicial.value)) ? mio : null;
  } catch {
    return null;
  }
}

export function ComprasPlay({ paquetes, suelta }: { paquetes: Paquete[]; suelta: Suelta | null }) {
  const { idioma } = useT();
  const tx = T[idioma] ?? T.es;
  const [servicio, setServicio] = useState<ServicioDigital | null | undefined>(undefined);
  const [precios, setPrecios] = useState<Record<string, string>>({});
  const [comprando, setComprando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "info" | "error"; texto: string } | null>(null);

  const formato = useCallback(
    (p: { currency: string; value: string }) => {
      try {
        return new Intl.NumberFormat(idioma === "hi" ? "en-IN" : idioma, { style: "currency", currency: p.currency, currencyDisplay: "narrowSymbol" }).format(Number(p.value));
      } catch {
        return `${p.value} ${p.currency}`;
      }
    },
    [idioma],
  );

  useEffect(() => {
    let vivo = true;
    (async () => {
      const w = window as VentanaPlay;
      if (!w.getDigitalGoodsService) return setServicio(null);
      try {
        const s = await w.getDigitalGoodsService(SERVICIO_PLAY);
        if (!vivo) return;
        if (!s) return setServicio(null);
        setServicio(s);
        const detalles = await s.getDetails(paquetes.map((p) => p.sku));
        if (vivo) setPrecios(Object.fromEntries(detalles.map((d) => [d.itemId, formato(d.price)])));
        const precio = suelta && (await precioSuelta(s, suelta, detalles));
        if (vivo && suelta && precio) {
          setPrecios((p) => ({ ...p, [suelta.sku]: formato(precio) }));
          medirSuelta("suelta_app_vista");
        }
        // Compras que quedaron sin acreditar o sin consumir (se cerró la app, se cortó la red…).
        let sumadas = 0;
        for (const c of await s.listPurchases()) {
          const r = await acreditar(c.itemId, c.purchaseToken);
          if (r.ok) sumadas += r.creditos;
        }
        if (vivo && sumadas > 0) {
          setAviso({ tipo: "ok", texto: tx.listo(sumadas) });
          window.setTimeout(() => window.location.reload(), 2500);
        }
      } catch {
        if (vivo) setServicio(null);
      }
    })();
    return () => {
      vivo = false;
    };
  }, [paquetes, suelta, formato, tx]);

  async function comprar(sku: string) {
    setComprando(sku);
    setAviso(null);
    if (sku === suelta?.sku) medirSuelta("suelta_app_toque");
    try {
      const pedido = new PaymentRequest([{ supportedMethods: SERVICIO_PLAY, data: { sku } }], { total: { label: "Total", amount: { currency: "USD", value: "0" } } });
      const respuesta = await pedido.show();
      const token = (respuesta.details as { purchaseToken?: string }).purchaseToken ?? "";
      const r = await acreditar(sku, token);
      await respuesta.complete(r.ok || r.pendiente ? "success" : "fail");
      if (r.ok) {
        setAviso({ tipo: "ok", texto: tx.listo(r.creditos) });
        window.setTimeout(() => window.location.reload(), 2500);
      } else setAviso({ tipo: r.pendiente ? "info" : "error", texto: r.pendiente ? tx.pendiente : tx.error });
    } catch (e) {
      // Cerrar la hoja de pago (AbortError) no es un error para mostrar.
      if (!(e instanceof DOMException && e.name === "AbortError")) setAviso({ tipo: "error", texto: tx.error });
    } finally {
      setComprando(null);
    }
  }

  if (servicio === undefined) return null;
  if (servicio === null) return <p className="tarjeta p-4 text-center text-sm text-texto-suave">{tx.noDisponible}</p>;
  return (
    <section className="space-y-4">
      <div className="text-center">
        <h2 className="font-display text-2xl">{tx.titulo}</h2>
        <p className="mt-1 text-sm text-texto-suave">{tx.nota}</p>
      </div>
      {aviso && (
        <p role="status" className={`tarjeta p-4 text-center text-sm ${aviso.tipo === "ok" ? "border-oro/50 text-oro-suave" : aviso.tipo === "error" ? "text-peligro" : "text-texto-suave"}`}>
          {aviso.texto}
        </p>
      )}
      {suelta && precios[suelta.sku] && (
        <div className="tarjeta aparecer flex flex-col items-center gap-3 border-oro/60 bg-gradient-to-r from-oro/15 via-oro/5 to-violeta/10 p-5 text-center">
          <p className="font-display text-2xl text-oro-suave">{suelta.nombre}</p>
          <p className="max-w-xl text-sm text-texto-suave">{suelta.texto}</p>
          <p className="font-display text-3xl text-oro-suave [font-variant-numeric:lining-nums]">
            <bdi>{precios[suelta.sku]}</bdi>
          </p>
          <button type="button" onClick={() => void comprar(suelta.sku)} disabled={comprando !== null} className="boton boton-primario w-full sm:w-auto">
            {comprando === suelta.sku ? tx.comprando : suelta.comprar}
          </button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {paquetes.map((p) => (
          <div key={p.sku} className="tarjeta flex flex-col items-center gap-3 p-5 text-center">
            <p className="font-display text-xl">{p.nombre}</p>
            <p className="text-sm text-texto-suave">
              {p.creditos} {tx.creditos}
            </p>
            <p className="font-display text-3xl text-oro-suave [font-variant-numeric:lining-nums]">{precios[p.sku] ?? "…"}</p>
            <button type="button" onClick={() => void comprar(p.sku)} disabled={comprando !== null || !precios[p.sku]} className="boton boton-primario w-full">
              {comprando === p.sku ? tx.comprando : tx.comprar}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
