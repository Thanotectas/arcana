import type { Idioma } from "@/lib/i18n/idiomas";

/** Primera carta de una cuenta nueva: bienvenida y un solo botón (sin elegir mazo, tirada ni pregunta). */
export const BIENVENIDA: Record<Idioma, { titulo: string; texto: string; boton: string; masOpciones: string }> = {
  es: { titulo: "Tu primera carta te espera", texto: "Respira, piensa en tu día y deja que Sibila baraje. Tu carta del día es gratis, hoy y cada día.", boton: "Barajar mis cartas", masOpciones: "Prefiero elegir mazo y tirada" },
  en: { titulo: "Your first card awaits", texto: "Breathe, think about your day and let Sibila shuffle. Your card of the day is free, today and every day.", boton: "Shuffle my cards", masOpciones: "I'd rather choose a deck and spread" },
  pt: { titulo: "Sua primeira carta te espera", texto: "Respire, pense no seu dia e deixe a Sibila embaralhar. Sua carta do dia é grátis, hoje e todos os dias.", boton: "Embaralhar minhas cartas", masOpciones: "Prefiro escolher baralho e tiragem" },
  fr: { titulo: "Ta première carte t'attend", texto: "Respire, pense à ta journée et laisse Sibila mélanger. Ta carte du jour est gratuite, aujourd'hui et chaque jour.", boton: "Mélanger mes cartes", masOpciones: "Je préfère choisir le jeu et le tirage" },
  tr: { titulo: "İlk kartın seni bekliyor", texto: "Nefes al, gününü düşün ve Sibila'nın kartları karıştırmasına izin ver. Günün kartı bugün ve her gün ücretsiz.", boton: "Kartlarımı karıştır", masOpciones: "Deste ve açılımı kendim seçeyim" },
  ar: { titulo: "ورقتك الأولى بانتظارك", texto: "لحظة هدوء وتفكير في اليوم، ثم تخلط سيبيلا الأوراق. ورقة اليوم مجانية، اليوم وكل يوم.", boton: "خلط الأوراق", masOpciones: "أفضّل اختيار المجموعة والسحبة" },
  id: { titulo: "Kartu pertamamu menunggu", texto: "Tarik napas, pikirkan harimu dan biarkan Sibila mengocok. Kartu harianmu gratis, hari ini dan setiap hari.", boton: "Kocok kartuku", masOpciones: "Aku ingin memilih dek dan susunan" },
  hi: { titulo: "आपका पहला कार्ड इंतज़ार कर रहा है", texto: "गहरी साँस लें, अपने दिन के बारे में सोचें और सिबिला को कार्ड फेंटने दें। आज का कार्ड मुफ़्त है, आज भी और हर दिन।", boton: "मेरे कार्ड फेंटें", masOpciones: "डेक और स्प्रेड ख़ुद चुनें" },
};
