import type { Idioma } from "@/lib/i18n/idiomas";

/**
 * Promoción de diciembre de 2026: 20 % de descuento en todos los paquetes (créditos, prueba y Círculo) hasta el
 * 31 de diciembre a medianoche de Bogotá, solo para las cuentas creadas antes del 1 de diciembre. El descuento se
 * aplica al crear la orden (Bold y PayPal validan el monto de la orden), así que no hace falta código. No llega a
 * Google Play: allí los precios los fija la consola de Play.
 */
export const PROMO_DICIEMBRE = {
  pct: 20,
  hasta: Date.parse("2027-01-01T00:00:00-05:00"),
  cuentasAntesDe: Date.parse("2026-12-01T00:00:00-05:00"),
} as const;

export const FIN_PROMO_DICIEMBRE = new Date(PROMO_DICIEMBRE.hasta).toISOString();

/** ¿La cuenta (por su fecha de creación) tiene el descuento ahora? */
export function tieneDescuentoDiciembre(creadaEn: string | null | undefined, ahora = Date.now()) {
  if (!creadaEn || ahora >= PROMO_DICIEMBRE.hasta) return false;
  const t = Date.parse(creadaEn);
  return Number.isFinite(t) && t < PROMO_DICIEMBRE.cuentasAntesDe;
}

const FACTOR = 1 - PROMO_DICIEMBRE.pct / 100;

/** Pesos con descuento, redondeados a la centena. */
export function descontarCOP(pesos: number) {
  return Math.round((pesos * FACTOR) / 100) * 100;
}

/** Centavos de dólar con descuento, terminados en 9 y nunca menos de US$0,99 (como los precios por país). */
export function descontarUSD(centavos: number) {
  return Math.max(99, Math.round((centavos * FACTOR) / 10) * 10 - 1);
}

export const TEXTOS_PROMO_DICIEMBRE: Record<Idioma, { titulo: string; texto: string; antes: string }> = {
  es: { titulo: "−20 % en todos los paquetes, solo para ti", texto: "Gracias por estar en Arcana desde antes de diciembre. Todos los paquetes y el Círculo Arcana tienen 20 % de descuento hasta el 31 de diciembre; el precio ya está rebajado.", antes: "Antes" },
  en: { titulo: "−20% on every pack, just for you", texto: "Thank you for being with Arcana since before December. Every pack and the Arcana Circle are 20% off until December 31; the price is already discounted.", antes: "Was" },
  pt: { titulo: "−20% em todos os pacotes, só para você", texto: "Obrigado por estar na Arcana desde antes de dezembro. Todos os pacotes e o Círculo Arcana têm 20% de desconto até 31 de dezembro; o preço já está com desconto.", antes: "Antes" },
  fr: { titulo: "−20 % sur tous les packs, rien que pour toi", texto: "Merci d'être sur Arcana depuis avant décembre. Tous les packs et le Cercle Arcana sont à −20 % jusqu'au 31 décembre ; le prix est déjà réduit.", antes: "Avant" },
  tr: { titulo: "Tüm paketlerde %20 indirim, sadece sana", texto: "Aralık'tan önce Arcana'ya katıldığın için teşekkürler. Tüm paketler ve Arcana Çemberi 31 Aralık'a kadar %20 indirimli; fiyat zaten indirimli gösteriliyor.", antes: "Önce" },
  ar: { titulo: "خصم 20٪ على كل الباقات، لهذا الحساب فقط", texto: "شكرًا على الوجود في أركانا منذ ما قبل ديسمبر. كل الباقات ودائرة Arcana بخصم 20٪ حتى 31 ديسمبر، والسعر المعروض مخفَّض بالفعل.", antes: "قبل" },
  id: { titulo: "Diskon 20% untuk semua paket, khusus untukmu", texto: "Terima kasih sudah bersama Arcana sejak sebelum Desember. Semua paket dan Arcana Circle diskon 20% sampai 31 Desember; harga sudah dipotong.", antes: "Sebelumnya" },
  hi: { titulo: "सभी पैक पर 20% छूट, सिर्फ़ इस खाते के लिए", texto: "दिसंबर से पहले से Arcana के साथ होने के लिए धन्यवाद। सभी पैक और Arcana Circle पर 31 दिसंबर तक 20% छूट है; क़ीमत पहले से घटी हुई दिख रही है।", antes: "पहले" },
};
