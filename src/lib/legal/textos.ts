import type { Idioma } from "@/lib/i18n/idiomas";

/** Correo para reembolsos, reclamos y datos personales (aparece en precios, reembolsos y términos). */
export const CORREO_CONTACTO = "sibila@miarcana.com";
/** Fecha de la última actualización de términos, precios y reembolsos. */
export const ACTUALIZADO_LEGAL = "2026-12-09";

type Seccion = { titulo: string; texto: string };

export interface TextosLegalesExtra {
  precios: {
    meta: { titulo: string; descripcion: string };
    titulo: string;
    intro: string;
    paquetesTitulo: string;
    creditos: string; // {n}
    porCredito: string; // {precio}
    prueba: string;
    circuloTitulo: string;
    circuloTexto: string;
    sinSuscripcion: string;
    gratisTitulo: string;
    gratisTexto: string;
    costosTitulo: string;
    costosIntro: string;
    credito: string; // {n} → «1 crédito» / «3 créditos»
    comoPagas: Seccion[];
    comprar: string;
    enlaces: { reembolsos: string; terminos: string };
  };
  reembolsos: { meta: { titulo: string; descripcion: string }; titulo: string; intro: string; secciones: Seccion[] };
  terminos: { pagos: string; extra: Seccion[] };
  actualizado: string;
}

const ES: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Precios de Arcana: paquetes de créditos y Círculo", descripcion: "Cuánto cuesta cada lectura en Arcana: paquetes de créditos desde 1 crédito, el Círculo Arcana de 30 días y todo lo que es gratis. Sin suscripciones." },
    titulo: "Precios",
    intro: "En Arcana pagas solo lo que usas: compras créditos y cada lectura gasta los suyos. Sin suscripciones ni renovaciones automáticas.",
    paquetesTitulo: "Paquetes de créditos",
    creditos: "{n} créditos",
    porCredito: "{precio} por crédito",
    prueba: "Para probar",
    circuloTitulo: "Círculo Arcana · 30 días",
    circuloTexto: "Tu cielo personal cada mañana, preguntas a Sibila sin cobro y 15 créditos. Se paga una vez y no se renueva solo.",
    sinSuscripcion: "Los créditos no vencen. Tu primera compra trae 2 créditos de regalo.",
    gratisTitulo: "Siempre gratis",
    gratisTexto: "La carta del día, el horóscopo y el rashifal diarios, las calculadoras (ascendente, biorritmo, Ank Jyotish, Manglik, Sade Sati), los números angelicales, la Biblioteca y la comunidad.",
    costosTitulo: "Lo que cuesta cada lectura",
    costosIntro: "Cada lectura gasta estos créditos. Una pregunta de seguimiento cuesta 1 crédito (la primera de cada lectura es gratis).",
    credito: "{n} cr.",
    comoPagas: [
      { titulo: "Cómo pagas", texto: "En Colombia pagas en pesos con Bold (tarjeta, PSE, Nequi). Fuera de Colombia pagas en dólares con PayPal (cuenta PayPal o tarjeta). Los precios en dólares se ajustan al país: en India, Indonesia, Turquía, Egipto y otros países son más bajos." },
      { titulo: "Impuestos y conversión", texto: "Tu banco puede aplicar su propia tasa de cambio o una comisión por compra internacional. Los valores aproximados en tu moneda son solo una referencia." },
    ],
    comprar: "Comprar créditos",
    enlaces: { reembolsos: "Política de reembolsos", terminos: "Términos y condiciones" },
  },
  reembolsos: {
    meta: { titulo: "Política de reembolsos de Arcana", descripcion: "Cómo pedir el reembolso de créditos que no has usado, del Círculo Arcana o de una lectura que falló." },
    titulo: "Política de reembolsos",
    intro: "Queremos que compres tranquila o tranquilo. Estas son las reglas, en palabras sencillas.",
    secciones: [
      { titulo: "Créditos que no has usado", texto: "Dentro de los 14 días siguientes a la compra puedes pedir el reembolso de los créditos de ese paquete que no hayas usado. Si usaste una parte, devolvemos la parte proporcional al precio pagado. Los créditos de regalo no se reembolsan." },
      { titulo: "Lecturas ya generadas", texto: "Una lectura ya generada no se reembolsa, porque el servicio se entregó en ese momento. Si una lectura falla por un error de Arcana (no se genera, queda incompleta o se corta), el crédito se devuelve automáticamente; si no fue así, escríbenos y lo revisamos." },
      { titulo: "Círculo Arcana", texto: "Dentro de los 14 días siguientes a la compra puedes pedir el reembolso del Círculo si no has usado sus créditos. El Círculo se paga una vez y no se renueva solo, así que no hay cobros futuros que cancelar." },
      { titulo: "Cómo pedirlo", texto: "Escribe a {correo} desde el correo de tu cuenta, con la fecha de la compra y, si la tienes, la referencia del pago. Respondemos en un máximo de 3 días hábiles." },
      { titulo: "Cuándo llega el dinero", texto: "El reembolso se hace al mismo medio con el que pagaste (Bold o PayPal). Según el banco, puede tardar de 5 a 10 días hábiles en verse. Si pagaste en otra moneda, el banco aplica su propia tasa de cambio." },
      { titulo: "Antes de un contracargo", texto: "Si algo salió mal con un pago, escríbenos primero: casi siempre lo resolvemos el mismo día. En Colombia conservas además tu derecho de retracto según la Ley 1480 de 2011." },
    ],
  },
  terminos: {
    pagos: "Las lecturas se pagan con créditos prepagados. Los créditos no tienen vencimiento y no son transferibles ni canjeables por dinero, salvo lo previsto en la política de reembolsos. Los precios están publicados en miarcana.com/precios. Los pagos se procesan a través de Bold (en Colombia, en pesos) y de PayPal (en el resto del mundo, en dólares); Arcana no almacena datos de tarjetas. Una vez generada una lectura, el crédito consumido no es reembolsable, salvo fallo técnico atribuible a Arcana, en cuyo caso se reintegra automáticamente.",
    extra: [
      { titulo: "8. Quién presta el servicio", texto: "Arcana (miarcana.com) es un servicio digital operado desde Colombia. Para cualquier asunto sobre tu cuenta, tus pagos o tus datos, escríbenos a {correo}." },
      { titulo: "9. Reembolsos", texto: "Puedes pedir el reembolso de créditos no usados y del Círculo Arcana dentro de los 14 días siguientes a la compra, en los términos de nuestra política de reembolsos (miarcana.com/reembolsos)." },
      { titulo: "10. Ley aplicable", texto: "Estos términos se rigen por las leyes de la República de Colombia, sin perjuicio de los derechos que te reconozcan las normas de protección al consumidor de tu país." },
    ],
  },
  actualizado: "Última actualización",
};

const EN: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Arcana pricing: credit packs and the Circle", descripcion: "What each reading costs on Arcana: credit packs from 1 credit, the 30-day Arcana Circle and everything that is free. No subscriptions." },
    titulo: "Pricing",
    intro: "On Arcana you only pay for what you use: you buy credits and each reading uses its own. No subscriptions, no automatic renewals.",
    paquetesTitulo: "Credit packs",
    creditos: "{n} credits",
    porCredito: "{precio} per credit",
    prueba: "To try it",
    circuloTitulo: "Arcana Circle · 30 days",
    circuloTexto: "Your personal sky every morning, questions to Sibila at no charge and 15 credits. Paid once; it does not renew by itself.",
    sinSuscripcion: "Credits never expire. Your first purchase comes with 2 bonus credits.",
    gratisTitulo: "Always free",
    gratisTexto: "The card of the day, the daily horoscope and rashifal, the calculators (ascendant, biorhythm, Ank Jyotish, Manglik, Sade Sati), angel numbers, the Library and the community.",
    costosTitulo: "What each reading costs",
    costosIntro: "Each reading uses these credits. A follow-up question costs 1 credit (the first one on each reading is free).",
    credito: "{n} cr.",
    comoPagas: [
      { titulo: "How you pay", texto: "In Colombia you pay in pesos with Bold (card, PSE, Nequi). Outside Colombia you pay in US dollars with PayPal (PayPal account or card). Dollar prices are adjusted by country: they are lower in India, Indonesia, Turkey, Egypt and other countries." },
      { titulo: "Taxes and conversion", texto: "Your bank may apply its own exchange rate or a fee for international purchases. Approximate amounts in your currency are only a reference." },
    ],
    comprar: "Buy credits",
    enlaces: { reembolsos: "Refund policy", terminos: "Terms and conditions" },
  },
  reembolsos: {
    meta: { titulo: "Arcana refund policy", descripcion: "How to request a refund for unused credits, the Arcana Circle or a reading that failed." },
    titulo: "Refund policy",
    intro: "We want you to buy with peace of mind. These are the rules, in plain words.",
    secciones: [
      { titulo: "Credits you haven't used", texto: "Within 14 days of purchase you can request a refund for the credits from that pack you haven't used. If you used part of it, we refund the proportional part of the price paid. Bonus credits are not refunded." },
      { titulo: "Readings already generated", texto: "A reading that has already been generated is not refunded, because the service was delivered at that moment. If a reading fails because of an Arcana error (it isn't generated, is incomplete or cuts off), the credit is returned automatically; if it wasn't, write to us and we'll check it." },
      { titulo: "Arcana Circle", texto: "Within 14 days of purchase you can request a refund for the Circle if you haven't used its credits. The Circle is paid once and does not renew by itself, so there are no future charges to cancel." },
      { titulo: "How to request it", texto: "Write to {correo} from your account email, with the purchase date and, if you have it, the payment reference. We reply within 3 business days at most." },
      { titulo: "When the money arrives", texto: "The refund goes to the same method you paid with (Bold or PayPal). Depending on the bank, it can take 5 to 10 business days to show. If you paid in another currency, the bank applies its own exchange rate." },
      { titulo: "Before a chargeback", texto: "If something went wrong with a payment, write to us first: we almost always solve it the same day." },
    ],
  },
  terminos: {
    pagos: "Readings are paid with prepaid credits. Credits do not expire and cannot be transferred or exchanged for money, except as set out in the refund policy. Prices are published at miarcana.com/precios. Payments are processed by Bold (in Colombia, in pesos) and PayPal (elsewhere, in US dollars); Arcana does not store card details. Once a reading has been generated, the credit used is not refundable, except for a technical failure attributable to Arcana, in which case it is returned automatically.",
    extra: [
      { titulo: "8. Who provides the service", texto: "Arcana (miarcana.com) is a digital service operated from Colombia. For anything about your account, payments or data, write to {correo}." },
      { titulo: "9. Refunds", texto: "You can request a refund for unused credits and for the Arcana Circle within 14 days of purchase, under our refund policy (miarcana.com/reembolsos)." },
      { titulo: "10. Governing law", texto: "These terms are governed by the laws of the Republic of Colombia, without prejudice to the rights granted to you by the consumer protection laws of your country." },
    ],
  },
  actualizado: "Last updated",
};

const PT: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Preços da Arcana: pacotes de créditos e Círculo", descripcion: "Quanto custa cada leitura na Arcana: pacotes a partir de 1 crédito, o Círculo Arcana de 30 dias e tudo o que é grátis. Sem assinaturas." },
    titulo: "Preços",
    intro: "Na Arcana você paga só o que usa: compra créditos e cada leitura gasta os seus. Sem assinaturas nem renovações automáticas.",
    paquetesTitulo: "Pacotes de créditos",
    creditos: "{n} créditos",
    porCredito: "{precio} por crédito",
    prueba: "Para testar",
    circuloTitulo: "Círculo Arcana · 30 dias",
    circuloTexto: "Seu céu pessoal toda manhã, perguntas à Sibila sem custo e 15 créditos. Paga-se uma vez e não se renova sozinho.",
    sinSuscripcion: "Os créditos não vencem. Sua primeira compra vem com 2 créditos de presente.",
    gratisTitulo: "Sempre grátis",
    gratisTexto: "A carta do dia, o horóscopo e o rashifal diários, as calculadoras (ascendente, biorritmo, Ank Jyotish, Manglik, Sade Sati), os números angelicais, a Biblioteca e a comunidade.",
    costosTitulo: "Quanto custa cada leitura",
    costosIntro: "Cada leitura gasta estes créditos. Uma pergunta de acompanhamento custa 1 crédito (a primeira de cada leitura é grátis).",
    credito: "{n} cr.",
    comoPagas: [
      { titulo: "Como você paga", texto: "Na Colômbia você paga em pesos com Bold. Fora da Colômbia você paga em dólares com PayPal (conta PayPal ou cartão). Os preços em dólares se ajustam ao país: na Índia, Indonésia, Turquia, Egito e outros países são mais baixos." },
      { titulo: "Impostos e conversão", texto: "Seu banco pode aplicar a própria taxa de câmbio ou uma tarifa por compra internacional. Os valores aproximados na sua moeda são só uma referência." },
    ],
    comprar: "Comprar créditos",
    enlaces: { reembolsos: "Política de reembolso", terminos: "Termos e condições" },
  },
  reembolsos: {
    meta: { titulo: "Política de reembolso da Arcana", descripcion: "Como pedir o reembolso de créditos não usados, do Círculo Arcana ou de uma leitura que falhou." },
    titulo: "Política de reembolso",
    intro: "Queremos que você compre com tranquilidade. Estas são as regras, em palavras simples.",
    secciones: [
      { titulo: "Créditos que você não usou", texto: "Nos 14 dias seguintes à compra você pode pedir o reembolso dos créditos desse pacote que não usou. Se usou uma parte, devolvemos a parte proporcional ao preço pago. Os créditos de presente não são reembolsados." },
      { titulo: "Leituras já geradas", texto: "Uma leitura já gerada não é reembolsada, porque o serviço foi entregue naquele momento. Se uma leitura falhar por erro da Arcana (não é gerada, fica incompleta ou é cortada), o crédito volta automaticamente; se não voltou, escreva para nós e verificamos." },
      { titulo: "Círculo Arcana", texto: "Nos 14 dias seguintes à compra você pode pedir o reembolso do Círculo se não usou seus créditos. O Círculo se paga uma vez e não se renova sozinho, então não há cobranças futuras para cancelar." },
      { titulo: "Como pedir", texto: "Escreva para {correo} a partir do e-mail da sua conta, com a data da compra e, se tiver, a referência do pagamento. Respondemos em até 3 dias úteis." },
      { titulo: "Quando o dinheiro chega", texto: "O reembolso é feito no mesmo meio com que você pagou (Bold ou PayPal). Dependendo do banco, pode levar de 5 a 10 dias úteis para aparecer. Se você pagou em outra moeda, o banco aplica a própria taxa de câmbio." },
      { titulo: "Antes de um estorno", texto: "Se algo deu errado com um pagamento, escreva para nós primeiro: quase sempre resolvemos no mesmo dia." },
    ],
  },
  terminos: {
    pagos: "As leituras são pagas com créditos pré-pagos. Os créditos não vencem e não são transferíveis nem trocáveis por dinheiro, salvo o previsto na política de reembolso. Os preços estão publicados em miarcana.com/precios. Os pagamentos são processados pela Bold (na Colômbia, em pesos) e pelo PayPal (no resto do mundo, em dólares); a Arcana não armazena dados de cartão. Depois de gerada uma leitura, o crédito usado não é reembolsável, salvo falha técnica atribuível à Arcana, caso em que é devolvido automaticamente.",
    extra: [
      { titulo: "8. Quem presta o serviço", texto: "A Arcana (miarcana.com) é um serviço digital operado a partir da Colômbia. Para qualquer assunto sobre sua conta, pagamentos ou dados, escreva para {correo}." },
      { titulo: "9. Reembolsos", texto: "Você pode pedir o reembolso de créditos não usados e do Círculo Arcana nos 14 dias seguintes à compra, nos termos da nossa política de reembolso (miarcana.com/reembolsos)." },
      { titulo: "10. Lei aplicável", texto: "Estes termos se regem pelas leis da República da Colômbia, sem prejuízo dos direitos que as normas de proteção ao consumidor do seu país lhe garantem." },
    ],
  },
  actualizado: "Última atualização",
};

const FR: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Tarifs d'Arcana : packs de crédits et Cercle", descripcion: "Ce que coûte chaque lecture sur Arcana : packs dès 1 crédit, le Cercle Arcana de 30 jours et tout ce qui est gratuit. Sans abonnement." },
    titulo: "Tarifs",
    intro: "Sur Arcana, tu ne paies que ce que tu utilises : tu achètes des crédits et chaque lecture utilise les siens. Sans abonnement ni renouvellement automatique.",
    paquetesTitulo: "Packs de crédits",
    creditos: "{n} crédits",
    porCredito: "{precio} par crédit",
    prueba: "Pour essayer",
    circuloTitulo: "Cercle Arcana · 30 jours",
    circuloTexto: "Ton ciel personnel chaque matin, des questions à Sibila sans frais et 15 crédits. Payé une fois, il ne se renouvelle pas tout seul.",
    sinSuscripcion: "Les crédits n'expirent pas. Ton premier achat inclut 2 crédits offerts.",
    gratisTitulo: "Toujours gratuit",
    gratisTexto: "La carte du jour, l'horoscope et le rashifal quotidiens, les calculateurs (ascendant, biorythme, Ank Jyotish, Manglik, Sade Sati), les nombres angéliques, la Bibliothèque et la communauté.",
    costosTitulo: "Ce que coûte chaque lecture",
    costosIntro: "Chaque lecture utilise ces crédits. Une question de suivi coûte 1 crédit (la première de chaque lecture est gratuite).",
    credito: "{n} cr.",
    comoPagas: [
      { titulo: "Comment tu paies", texto: "En Colombie, tu paies en pesos avec Bold. Hors de Colombie, tu paies en dollars avec PayPal (compte PayPal ou carte). Les prix en dollars sont ajustés selon le pays : ils sont plus bas en Inde, en Indonésie, en Turquie, en Égypte et dans d'autres pays." },
      { titulo: "Taxes et conversion", texto: "Ta banque peut appliquer son propre taux de change ou des frais d'achat international. Les montants approximatifs dans ta devise ne sont qu'une référence." },
    ],
    comprar: "Acheter des crédits",
    enlaces: { reembolsos: "Politique de remboursement", terminos: "Conditions générales" },
  },
  reembolsos: {
    meta: { titulo: "Politique de remboursement d'Arcana", descripcion: "Comment demander le remboursement de crédits non utilisés, du Cercle Arcana ou d'une lecture qui a échoué." },
    titulo: "Politique de remboursement",
    intro: "Nous voulons que tu achètes l'esprit tranquille. Voici les règles, simplement.",
    secciones: [
      { titulo: "Crédits non utilisés", texto: "Dans les 14 jours suivant l'achat, tu peux demander le remboursement des crédits de ce pack que tu n'as pas utilisés. Si tu en as utilisé une partie, nous remboursons la part proportionnelle au prix payé. Les crédits offerts ne sont pas remboursés." },
      { titulo: "Lectures déjà générées", texto: "Une lecture déjà générée n'est pas remboursée, car le service a été fourni à ce moment-là. Si une lecture échoue à cause d'une erreur d'Arcana (non générée, incomplète ou coupée), le crédit est rendu automatiquement ; sinon, écris-nous et nous vérifions." },
      { titulo: "Cercle Arcana", texto: "Dans les 14 jours suivant l'achat, tu peux demander le remboursement du Cercle si tu n'as pas utilisé ses crédits. Le Cercle se paie une fois et ne se renouvelle pas tout seul : il n'y a pas de prélèvement futur à annuler." },
      { titulo: "Comment le demander", texto: "Écris à {correo} depuis l'adresse de ton compte, avec la date d'achat et, si tu l'as, la référence du paiement. Nous répondons sous 3 jours ouvrés maximum." },
      { titulo: "Quand l'argent arrive", texto: "Le remboursement se fait sur le moyen utilisé pour payer (Bold ou PayPal). Selon la banque, il peut mettre 5 à 10 jours ouvrés à apparaître. Si tu as payé dans une autre devise, la banque applique son propre taux de change." },
      { titulo: "Avant une contestation", texto: "Si quelque chose s'est mal passé avec un paiement, écris-nous d'abord : nous le réglons presque toujours le jour même." },
    ],
  },
  terminos: {
    pagos: "Les lectures se paient avec des crédits prépayés. Les crédits n'expirent pas et ne sont ni transférables ni échangeables contre de l'argent, sauf dans les cas prévus par la politique de remboursement. Les prix sont publiés sur miarcana.com/precios. Les paiements sont traités par Bold (en Colombie, en pesos) et par PayPal (ailleurs, en dollars) ; Arcana ne conserve aucune donnée de carte. Une fois une lecture générée, le crédit utilisé n'est pas remboursable, sauf défaillance technique imputable à Arcana, auquel cas il est rendu automatiquement.",
    extra: [
      { titulo: "8. Qui fournit le service", texto: "Arcana (miarcana.com) est un service numérique exploité depuis la Colombie. Pour toute question sur ton compte, tes paiements ou tes données, écris à {correo}." },
      { titulo: "9. Remboursements", texto: "Tu peux demander le remboursement des crédits non utilisés et du Cercle Arcana dans les 14 jours suivant l'achat, selon notre politique de remboursement (miarcana.com/reembolsos)." },
      { titulo: "10. Droit applicable", texto: "Ces conditions sont régies par les lois de la République de Colombie, sans préjudice des droits que te reconnaissent les règles de protection des consommateurs de ton pays." },
    ],
  },
  actualizado: "Dernière mise à jour",
};

const TR: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Arcana fiyatları: kredi paketleri ve Çember", descripcion: "Arcana'da her okumanın fiyatı: 1 krediden başlayan paketler, 30 günlük Arcana Çemberi ve ücretsiz olan her şey. Abonelik yok." },
    titulo: "Fiyatlar",
    intro: "Arcana'da sadece kullandığın kadar ödersin: kredi alırsın, her okuma kendi kredisini harcar. Abonelik ya da otomatik yenileme yok.",
    paquetesTitulo: "Kredi paketleri",
    creditos: "{n} kredi",
    porCredito: "kredi başına {precio}",
    prueba: "Denemek için",
    circuloTitulo: "Arcana Çemberi · 30 gün",
    circuloTexto: "Her sabah kişisel gökyüzün, Sibila'ya ücretsiz sorular ve 15 kredi. Bir kez ödenir, kendiliğinden yenilenmez.",
    sinSuscripcion: "Kredilerin süresi dolmaz. İlk alışverişinde 2 hediye kredi var.",
    gratisTitulo: "Her zaman ücretsiz",
    gratisTexto: "Günün kartı, günlük burç yorumu ve rashifal, hesaplayıcılar (yükselen, bioritim, Ank Jyotish, Manglik, Sade Sati), melek sayıları, Kütüphane ve topluluk.",
    costosTitulo: "Her okumanın fiyatı",
    costosIntro: "Her okuma bu kadar kredi harcar. Takip sorusu 1 kredidir (her okumanın ilk sorusu ücretsiz).",
    credito: "{n} kr.",
    comoPagas: [
      { titulo: "Nasıl ödersin", texto: "Kolombiya'da Bold ile peso olarak ödersin. Kolombiya dışında PayPal ile dolar olarak ödersin (PayPal hesabı ya da kart). Dolar fiyatları ülkeye göre ayarlanır: Hindistan, Endonezya, Türkiye, Mısır ve diğer ülkelerde daha düşüktür." },
      { titulo: "Vergiler ve kur", texto: "Bankan kendi döviz kurunu ya da yurt dışı alışveriş ücretini uygulayabilir. Kendi para birimindeki yaklaşık tutarlar yalnızca referanstır." },
    ],
    comprar: "Kredi satın al",
    enlaces: { reembolsos: "İade politikası", terminos: "Şartlar ve koşullar" },
  },
  reembolsos: {
    meta: { titulo: "Arcana iade politikası", descripcion: "Kullanmadığın krediler, Arcana Çemberi ya da başarısız bir okuma için nasıl iade istenir." },
    titulo: "İade politikası",
    intro: "İçin rahat alışveriş yapmanı istiyoruz. Kurallar, sade bir dille:",
    secciones: [
      { titulo: "Kullanmadığın krediler", texto: "Satın almadan sonraki 14 gün içinde o paketten kullanmadığın kredilerin iadesini isteyebilirsin. Bir kısmını kullandıysan ödenen fiyatın orantılı kısmını iade ederiz. Hediye krediler iade edilmez." },
      { titulo: "Oluşturulmuş okumalar", texto: "Oluşturulmuş bir okuma iade edilmez, çünkü hizmet o anda teslim edilmiştir. Bir okuma Arcana'nın hatası yüzünden başarısız olursa (oluşmaz, eksik kalır ya da kesilir) kredi otomatik olarak geri verilir; verilmediyse bize yaz, kontrol edelim." },
      { titulo: "Arcana Çemberi", texto: "Satın almadan sonraki 14 gün içinde, kredilerini kullanmadıysan Çember'in iadesini isteyebilirsin. Çember bir kez ödenir ve kendiliğinden yenilenmez; iptal edilecek gelecek ödeme yoktur." },
      { titulo: "Nasıl istenir", texto: "Hesabının e-postasından {correo} adresine, alışveriş tarihini ve varsa ödeme referansını yazarak başvur. En geç 3 iş günü içinde yanıt veririz." },
      { titulo: "Para ne zaman gelir", texto: "İade, ödediğin yöntemle (Bold ya da PayPal) yapılır. Bankaya göre görünmesi 5-10 iş günü sürebilir. Başka bir para biriminde ödediysen banka kendi kurunu uygular." },
      { titulo: "Ters ibraz öncesinde", texto: "Bir ödemede sorun olduysa önce bize yaz: neredeyse her zaman aynı gün çözeriz." },
    ],
  },
  terminos: {
    pagos: "Okumalar ön ödemeli kredilerle ödenir. Kredilerin süresi dolmaz; iade politikasında belirtilenler dışında devredilemez ve paraya çevrilemez. Fiyatlar miarcana.com/precios adresinde yayımlanır. Ödemeler Bold (Kolombiya'da, peso) ve PayPal (diğer ülkelerde, dolar) üzerinden işlenir; Arcana kart bilgisi saklamaz. Oluşturulmuş bir okuma için harcanan kredi, Arcana'dan kaynaklanan teknik bir hata dışında iade edilmez; böyle bir hatada otomatik olarak geri verilir.",
    extra: [
      { titulo: "8. Hizmeti kim sunar", texto: "Arcana (miarcana.com), Kolombiya'dan işletilen dijital bir hizmettir. Hesabın, ödemelerin ya da verilerinle ilgili her konuda {correo} adresine yaz." },
      { titulo: "9. İadeler", texto: "Kullanılmamış krediler ve Arcana Çemberi için satın almadan sonraki 14 gün içinde, iade politikamız (miarcana.com/reembolsos) kapsamında iade isteyebilirsin." },
      { titulo: "10. Uygulanacak hukuk", texto: "Bu şartlar, ülkenin tüketici koruma kurallarının sana tanıdığı haklar saklı kalmak üzere Kolombiya Cumhuriyeti yasalarına tabidir." },
    ],
  },
  actualizado: "Son güncelleme",
};

const AR: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "أسعار أركانا: باقات الرصيد والدائرة", descripcion: "كم تكلف كل قراءة في أركانا: باقات تبدأ من رصيد واحد، ودائرة أركانا لمدة 30 يومًا، وكل ما هو مجاني. دون اشتراكات." },
    titulo: "الأسعار",
    intro: "في أركانا تدفع فقط مقابل ما تستخدمه: تشتري رصيدًا وكل قراءة تستهلك رصيدها. دون اشتراكات أو تجديد تلقائي.",
    paquetesTitulo: "باقات الرصيد",
    creditos: "{n} رصيد",
    porCredito: "{precio} للرصيد الواحد",
    prueba: "للتجربة",
    circuloTitulo: "دائرة أركانا · 30 يومًا",
    circuloTexto: "سماؤك الشخصية كل صباح، وأسئلة لسيبيلا دون مقابل، و15 رصيدًا. تُدفع مرة واحدة ولا تتجدد تلقائيًا.",
    sinSuscripcion: "الرصيد لا تنتهي صلاحيته. أول عملية شراء تأتي مع رصيدين هدية.",
    gratisTitulo: "مجاني دائمًا",
    gratisTexto: "ورقة اليوم، والأبراج والراشيفال اليومية، والحاسبات (الطالع، الإيقاع الحيوي، أنك جيوتيش، مانغليك، سادي ساتي)، وأرقام الملائكة، والمكتبة، والمجتمع.",
    costosTitulo: "تكلفة كل قراءة",
    costosIntro: "كل قراءة تستهلك هذا الرصيد. سؤال المتابعة يكلّف رصيدًا واحدًا (السؤال الأول في كل قراءة مجاني).",
    credito: "{n} رصيد",
    comoPagas: [
      { titulo: "طريقة الدفع", texto: "في كولومبيا تدفع بالبيزو عبر Bold. خارج كولومبيا تدفع بالدولار عبر PayPal (حساب PayPal أو بطاقة). أسعار الدولار تُعدَّل حسب البلد، وفي دول الخليج تكون أعلى، وفي الهند وإندونيسيا ومصر ودول أخرى أقل." },
      { titulo: "الضرائب وتحويل العملة", texto: "قد يطبّق بنكك سعر صرف خاصًا به أو رسومًا على الشراء الدولي. المبالغ التقريبية بعملتك للاسترشاد فقط." },
    ],
    comprar: "اشترِ رصيدًا",
    enlaces: { reembolsos: "سياسة الاسترداد", terminos: "الشروط والأحكام" },
  },
  reembolsos: {
    meta: { titulo: "سياسة الاسترداد في أركانا", descripcion: "كيف تطلب استرداد رصيد لم تستخدمه، أو دائرة أركانا، أو قراءة فشلت." },
    titulo: "سياسة الاسترداد",
    intro: "نريدك أن تشتري براحة بال. هذه هي القواعد بكلمات بسيطة.",
    secciones: [
      { titulo: "رصيد لم تستخدمه", texto: "خلال 14 يومًا من الشراء يمكنك طلب استرداد ما لم تستخدمه من رصيد تلك الباقة. إن استخدمت جزءًا منها، نعيد الجزء المتناسب من السعر المدفوع. الرصيد المُهدى لا يُسترد." },
      { titulo: "قراءات تم إنشاؤها", texto: "القراءة التي أُنشئت لا تُسترد لأن الخدمة قُدّمت في تلك اللحظة. إن فشلت قراءة بسبب خطأ من أركانا (لم تُنشأ أو جاءت ناقصة أو انقطعت) يعود الرصيد تلقائيًا؛ وإن لم يعد، راسلنا لنتحقق." },
      { titulo: "دائرة أركانا", texto: "خلال 14 يومًا من الشراء يمكنك طلب استرداد الدائرة إن لم تستخدم رصيدها. الدائرة تُدفع مرة واحدة ولا تتجدد تلقائيًا، فلا توجد رسوم مستقبلية لإلغائها." },
      { titulo: "كيف تطلبه", texto: "راسلنا على {correo} من البريد المسجّل في حسابك، مع تاريخ الشراء ومرجع الدفع إن وُجد. نرد خلال 3 أيام عمل كحد أقصى." },
      { titulo: "متى يصل المال", texto: "يُعاد المبلغ إلى وسيلة الدفع نفسها (Bold أو PayPal). حسب البنك، قد يستغرق ظهوره من 5 إلى 10 أيام عمل. إن دفعت بعملة أخرى يطبّق البنك سعر صرفه." },
      { titulo: "قبل الاعتراض على الدفع", texto: "إن حدثت مشكلة في دفعة ما، راسلنا أولًا: غالبًا نحلّها في اليوم نفسه." },
    ],
  },
  terminos: {
    pagos: "تُدفع القراءات برصيد مسبق الدفع. لا تنتهي صلاحية الرصيد ولا يمكن تحويله أو استبداله بالمال إلا وفق سياسة الاسترداد. الأسعار منشورة في miarcana.com/precios. تتم المدفوعات عبر Bold (في كولومبيا بالبيزو) وPayPal (في بقية العالم بالدولار)؛ ولا تحتفظ أركانا ببيانات البطاقات. بعد إنشاء القراءة لا يُسترد الرصيد المستهلك، إلا في حال خلل تقني من أركانا، فيعود تلقائيًا.",
    extra: [
      { titulo: "8. من يقدّم الخدمة", texto: "أركانا (miarcana.com) خدمة رقمية تُدار من كولومبيا. لأي أمر يخص حسابك أو مدفوعاتك أو بياناتك، راسلنا على {correo}." },
      { titulo: "9. الاسترداد", texto: "يمكنك طلب استرداد الرصيد غير المستخدم ودائرة أركانا خلال 14 يومًا من الشراء، وفق سياسة الاسترداد لدينا (miarcana.com/reembolsos)." },
      { titulo: "10. القانون الواجب التطبيق", texto: "تخضع هذه الشروط لقوانين جمهورية كولومبيا، دون المساس بالحقوق التي تمنحك إياها قوانين حماية المستهلك في بلدك." },
    ],
  },
  actualizado: "آخر تحديث",
};

const ID: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Harga Arcana: paket kredit dan Lingkaran", descripcion: "Berapa harga tiap bacaan di Arcana: paket mulai 1 kredit, Lingkaran Arcana 30 hari, dan semua yang gratis. Tanpa langganan." },
    titulo: "Harga",
    intro: "Di Arcana kamu hanya membayar yang kamu pakai: beli kredit, dan tiap bacaan memakai kreditnya sendiri. Tanpa langganan dan tanpa perpanjangan otomatis.",
    paquetesTitulo: "Paket kredit",
    creditos: "{n} kredit",
    porCredito: "{precio} per kredit",
    prueba: "Untuk mencoba",
    circuloTitulo: "Lingkaran Arcana · 30 hari",
    circuloTexto: "Langit pribadimu tiap pagi, pertanyaan ke Sibila tanpa biaya, dan 15 kredit. Dibayar sekali, tidak diperpanjang otomatis.",
    sinSuscripcion: "Kredit tidak kedaluwarsa. Pembelian pertamamu dapat 2 kredit hadiah.",
    gratisTitulo: "Selalu gratis",
    gratisTexto: "Kartu hari ini, horoskop dan rashifal harian, kalkulator (ascendant, bioritme, Ank Jyotish, Manglik, Sade Sati), angka malaikat, Perpustakaan, dan komunitas.",
    costosTitulo: "Harga tiap bacaan",
    costosIntro: "Tiap bacaan memakai kredit ini. Pertanyaan lanjutan 1 kredit (pertanyaan pertama di tiap bacaan gratis).",
    credito: "{n} kr.",
    comoPagas: [
      { titulo: "Cara membayar", texto: "Di Kolombia kamu membayar dalam peso dengan Bold. Di luar Kolombia kamu membayar dalam dolar dengan PayPal (akun PayPal atau kartu). Harga dolar disesuaikan per negara: di India, Indonesia, Turki, Mesir, dan negara lain lebih murah." },
      { titulo: "Pajak dan konversi", texto: "Bankmu bisa memakai kursnya sendiri atau biaya transaksi internasional. Nilai perkiraan dalam mata uangmu hanya sebagai acuan." },
    ],
    comprar: "Beli kredit",
    enlaces: { reembolsos: "Kebijakan pengembalian dana", terminos: "Syarat dan ketentuan" },
  },
  reembolsos: {
    meta: { titulo: "Kebijakan pengembalian dana Arcana", descripcion: "Cara meminta pengembalian dana untuk kredit yang belum dipakai, Lingkaran Arcana, atau bacaan yang gagal." },
    titulo: "Kebijakan pengembalian dana",
    intro: "Kami ingin kamu membeli dengan tenang. Inilah aturannya, dengan bahasa sederhana.",
    secciones: [
      { titulo: "Kredit yang belum dipakai", texto: "Dalam 14 hari setelah pembelian kamu bisa meminta pengembalian dana untuk kredit dari paket itu yang belum dipakai. Jika sebagian sudah dipakai, kami kembalikan bagian yang sebanding dengan harga yang dibayar. Kredit hadiah tidak dikembalikan." },
      { titulo: "Bacaan yang sudah dibuat", texto: "Bacaan yang sudah dibuat tidak dikembalikan, karena layanan diberikan saat itu. Jika bacaan gagal karena kesalahan Arcana (tidak terbuat, tidak lengkap, atau terpotong), kredit dikembalikan otomatis; jika belum, tulis ke kami dan kami periksa." },
      { titulo: "Lingkaran Arcana", texto: "Dalam 14 hari setelah pembelian kamu bisa meminta pengembalian dana Lingkaran jika kreditnya belum dipakai. Lingkaran dibayar sekali dan tidak diperpanjang otomatis, jadi tidak ada tagihan berikutnya untuk dibatalkan." },
      { titulo: "Cara memintanya", texto: "Tulis ke {correo} dari email akunmu, dengan tanggal pembelian dan, jika ada, referensi pembayaran. Kami membalas paling lambat 3 hari kerja." },
      { titulo: "Kapan uangnya kembali", texto: "Dana dikembalikan ke metode yang sama saat kamu membayar (Bold atau PayPal). Tergantung bank, bisa butuh 5-10 hari kerja. Jika kamu membayar dengan mata uang lain, bank memakai kursnya sendiri." },
      { titulo: "Sebelum chargeback", texto: "Jika ada masalah dengan pembayaran, tulis ke kami dulu: hampir selalu kami selesaikan di hari yang sama." },
    ],
  },
  terminos: {
    pagos: "Bacaan dibayar dengan kredit prabayar. Kredit tidak kedaluwarsa dan tidak dapat dipindahkan atau ditukar dengan uang, kecuali sesuai kebijakan pengembalian dana. Harga diumumkan di miarcana.com/precios. Pembayaran diproses oleh Bold (di Kolombia, dalam peso) dan PayPal (di negara lain, dalam dolar); Arcana tidak menyimpan data kartu. Setelah bacaan dibuat, kredit yang terpakai tidak dikembalikan, kecuali ada gangguan teknis dari Arcana, yang dikembalikan otomatis.",
    extra: [
      { titulo: "8. Siapa penyedia layanan", texto: "Arcana (miarcana.com) adalah layanan digital yang dioperasikan dari Kolombia. Untuk urusan akun, pembayaran, atau datamu, tulis ke {correo}." },
      { titulo: "9. Pengembalian dana", texto: "Kamu bisa meminta pengembalian dana untuk kredit yang belum dipakai dan Lingkaran Arcana dalam 14 hari setelah pembelian, sesuai kebijakan kami (miarcana.com/reembolsos)." },
      { titulo: "10. Hukum yang berlaku", texto: "Syarat ini tunduk pada hukum Republik Kolombia, tanpa mengurangi hak yang diberikan oleh aturan perlindungan konsumen di negaramu." },
    ],
  },
  actualizado: "Terakhir diperbarui",
};

const HI: TextosLegalesExtra = {
  precios: {
    meta: { titulo: "Arcana की क़ीमतें: क्रेडिट पैक और सर्कल", descripcion: "Arcana पर हर रीडिंग की क़ीमत: 1 क्रेडिट से शुरू होने वाले पैक, 30 दिन का Arcana सर्कल और सब कुछ जो मुफ़्त है। कोई सब्सक्रिप्शन नहीं।" },
    titulo: "क़ीमतें",
    intro: "Arcana पर आप सिर्फ़ उतना ही देते हैं जितना इस्तेमाल करते हैं: क्रेडिट ख़रीदिए और हर रीडिंग अपने क्रेडिट लेती है। कोई सब्सक्रिप्शन या अपने-आप नवीनीकरण नहीं।",
    paquetesTitulo: "क्रेडिट पैक",
    creditos: "{n} क्रेडिट",
    porCredito: "{precio} प्रति क्रेडिट",
    prueba: "आज़माने के लिए",
    circuloTitulo: "Arcana सर्कल · 30 दिन",
    circuloTexto: "हर सुबह आपका निजी आकाश, सिबिला से बिना शुल्क सवाल और 15 क्रेडिट। एक बार भुगतान, अपने-आप नवीनीकरण नहीं।",
    sinSuscripcion: "क्रेडिट की कोई समय-सीमा नहीं। पहली ख़रीद पर 2 क्रेडिट उपहार में।",
    gratisTitulo: "हमेशा मुफ़्त",
    gratisTexto: "आज का कार्ड, दैनिक राशिफल, कैलकुलेटर (लग्न, बायोरिदम, अंक ज्योतिष, मांगलिक, साढ़ेसाती), एंजेल नंबर, पुस्तकालय और समुदाय।",
    costosTitulo: "हर रीडिंग की क़ीमत",
    costosIntro: "हर रीडिंग इतने क्रेडिट लेती है। अगला सवाल 1 क्रेडिट का है (हर रीडिंग का पहला सवाल मुफ़्त)।",
    credito: "{n} क्रे.",
    comoPagas: [
      { titulo: "भुगतान कैसे करें", texto: "भारत समेत कोलंबिया के बाहर आप PayPal से डॉलर में भुगतान करते हैं (PayPal खाता या अंतरराष्ट्रीय लेन-देन वाला कार्ड)। डॉलर की क़ीमतें देश के हिसाब से तय होती हैं: भारत में ये काफ़ी कम हैं। कोलंबिया में भुगतान Bold से पेसो में होता है।" },
      { titulo: "कर और मुद्रा रूपांतरण", texto: "आपका बैंक अपनी विनिमय दर या अंतरराष्ट्रीय लेन-देन शुल्क लगा सकता है। रुपये में दिखाई गई राशि सिर्फ़ अनुमान है।" },
    ],
    comprar: "क्रेडिट ख़रीदें",
    enlaces: { reembolsos: "रिफ़ंड नीति", terminos: "नियम और शर्तें" },
  },
  reembolsos: {
    meta: { titulo: "Arcana की रिफ़ंड नीति", descripcion: "बिना इस्तेमाल हुए क्रेडिट, Arcana सर्कल या विफल रीडिंग के लिए रिफ़ंड कैसे माँगें।" },
    titulo: "रिफ़ंड नीति",
    intro: "हम चाहते हैं कि आप निश्चिंत होकर ख़रीदें। ये हैं नियम, आसान शब्दों में।",
    secciones: [
      { titulo: "बिना इस्तेमाल हुए क्रेडिट", texto: "ख़रीद के 14 दिनों के भीतर आप उस पैक के बिना इस्तेमाल हुए क्रेडिट का रिफ़ंड माँग सकते हैं। अगर कुछ इस्तेमाल हो गए हैं, तो चुकाई गई क़ीमत का अनुपातिक हिस्सा लौटाया जाता है। उपहार वाले क्रेडिट का रिफ़ंड नहीं होता।" },
      { titulo: "बन चुकी रीडिंग", texto: "बन चुकी रीडिंग का रिफ़ंड नहीं होता, क्योंकि सेवा उसी समय दे दी गई। अगर Arcana की गलती से रीडिंग विफल हो (न बने, अधूरी रहे या बीच में कट जाए), तो क्रेडिट अपने-आप लौट आता है; न लौटे तो हमें लिखिए, हम जाँचेंगे।" },
      { titulo: "Arcana सर्कल", texto: "ख़रीद के 14 दिनों के भीतर, अगर आपने उसके क्रेडिट इस्तेमाल नहीं किए हैं, तो सर्कल का रिफ़ंड माँग सकते हैं। सर्कल एक बार का भुगतान है और अपने-आप नवीनीकृत नहीं होता, इसलिए आगे कोई शुल्क रद्द करने की ज़रूरत नहीं।" },
      { titulo: "कैसे माँगें", texto: "अपने खाते के ईमेल से {correo} पर लिखिए, ख़रीद की तारीख़ और भुगतान का रेफ़रेंस (अगर हो) के साथ। हम अधिकतम 3 कार्यदिवसों में जवाब देते हैं।" },
      { titulo: "पैसा कब आएगा", texto: "रिफ़ंड उसी तरीक़े से होता है जिससे आपने भुगतान किया (Bold या PayPal)। बैंक के अनुसार दिखने में 5 से 10 कार्यदिवस लग सकते हैं। दूसरी मुद्रा में भुगतान किया हो तो बैंक अपनी विनिमय दर लगाता है।" },
      { titulo: "चार्जबैक से पहले", texto: "किसी भुगतान में दिक़्क़त हो तो पहले हमें लिखिए: हम लगभग हमेशा उसी दिन हल कर देते हैं।" },
    ],
  },
  terminos: {
    pagos: "रीडिंग का भुगतान प्रीपेड क्रेडिट से होता है। क्रेडिट की कोई समय-सीमा नहीं है और रिफ़ंड नीति के अलावा इन्हें किसी और को देना या पैसे में बदलना संभव नहीं। क़ीमतें miarcana.com/precios पर प्रकाशित हैं। भुगतान Bold (कोलंबिया में, पेसो में) और PayPal (बाक़ी दुनिया में, डॉलर में) से होते हैं; Arcana कार्ड की जानकारी नहीं रखता। रीडिंग बन जाने के बाद उसमें लगा क्रेडिट वापस नहीं होता, सिवाय Arcana की तकनीकी गड़बड़ी के, जिसमें वह अपने-आप लौट आता है।",
    extra: [
      { titulo: "8. सेवा कौन देता है", texto: "Arcana (miarcana.com) कोलंबिया से संचालित एक डिजिटल सेवा है। अपने खाते, भुगतान या डेटा से जुड़ी किसी भी बात के लिए {correo} पर लिखिए।" },
      { titulo: "9. रिफ़ंड", texto: "बिना इस्तेमाल हुए क्रेडिट और Arcana सर्कल का रिफ़ंड ख़रीद के 14 दिनों के भीतर हमारी रिफ़ंड नीति (miarcana.com/reembolsos) के अनुसार माँगा जा सकता है।" },
      { titulo: "10. लागू क़ानून", texto: "ये शर्तें कोलंबिया गणराज्य के क़ानूनों के अधीन हैं, आपके देश के उपभोक्ता संरक्षण नियमों से मिले अधिकारों पर कोई असर डाले बिना।" },
    ],
  },
  actualizado: "अंतिम अपडेट",
};

export const TEXTOS_LEGALES_EXTRA: Record<Idioma, TextosLegalesExtra> = { es: ES, en: EN, pt: PT, fr: FR, tr: TR, ar: AR, id: ID, hi: HI };
