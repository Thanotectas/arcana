# Y Combinator · tanda de primavera 2027 (X27) · borrador

**Fecha límite:** estimada alrededor del 8 de febrero de 2027, a las 8 p. m. hora del Pacífico. YC aún no la publica, así que hay que confirmarla en ycombinator.com/apply.
**Formulario:** ycombinator.com/apply. La cuenta y el perfil del fundador los creas tú.

Notas para ti (en español):
- Las respuestas van en inglés. YC prefiere un lenguaje directo, frases cortas y cifras reales sin adornos. Las cifras de abajo son del 10 de diciembre; **las actualizo la semana antes de enviar**.
- Lo que va `[ENTRE CORCHETES]` es tuyo: experiencia, historia personal y logros. No lo invento.
- **Video del fundador (1 minuto, obligatorio):** tú, a cámara, en inglés. El guion está al final.
- **Video demo (opcional, recomendado):** 1 a 3 minutos grabando la pantalla de la app. Sirve de base el reel en inglés de Product Hunt.
- Si te aceptan, YC invierte con su contrato estándar y pide que la empresa sea una C-corp de Delaware con SinVueltas S.A.S. como filial. No hay que hacerlo antes de aplicar.

---

## Company

**Company name:** Arcana

**Describe what your company does in 50 characters or less:**
> Tarot and astrology, written in your language (46)

**Company URL:** https://miarcana.com
**Product link:** https://play.google.com/store/apps/details?id=com.miarcana.app

**What is your company going to make?**
> Arcana is a consumer app for tarot, astrology and numerology, written natively in 8 languages: English, Spanish, Portuguese, French, Turkish, Arabic, Bahasa Indonesia and Hindi.
>
> The big astrology apps are built in English for Western users and translated later, if at all. But most people who read their horoscope every day live in India, Latin America, the Middle East and Southeast Asia, and the traditions they care about are Vedic astrology, Arabic letter numerology (abjad) or Chinese astrology, not only Western sun signs.
>
> Arcana combines those traditions in one app. Every reading is generated for the person's question and chart in their own language, and it is guided by Sibila, a recurring character with her own voice who also answers people on Instagram, Facebook and YouTube in Spanish, Arabic and Hindi. The card of the day, the daily horoscope and the moon calendar are free; full readings and narrated audio are paid with credit packs or a membership, with local prices and local payment methods through Google Play (including UPI in India).

**Where do you live now, and where would the company be based after YC?**
> Bogotá, Colombia. [DESPUÉS DE YC: San Francisco durante la tanda y luego Bogotá / ELIGE].

---

## Progress

**How far along are you?**
> Live on the web since September 30, 2026 and on Google Play in 178 countries since December 2026. 162 registered users from 27 countries and 286 readings generated, built and operated by one founder. Signups went from about 10 a week in October to 26–52 a week since late November, after we started publishing daily short videos with Sibila in Spanish, Arabic and Hindi. Monetization went live in late November; revenue is still close to zero (first paid order: USD 2.49).

**How long have each of you been working on this? How much of that has been full-time?**
> [X MESES / TIEMPO COMPLETO O PARCIAL]. The first version went live on September 30, 2026.

**What tech stack are you using, or planning to use, to build this product?**
> Next.js on Vercel, Supabase (Postgres, auth, storage), Claude for every reading and for Sibila's replies on social media, ElevenLabs for Sibila's voice, the astronomia library (Meeus algorithms) for Western and Vedic chart calculations, Trusted Web Activity for Android with Google Play Billing, and the Meta, YouTube and Telegram APIs for automated publishing in three languages.

**Are people using your product?** Yes.
**How many active users or customers do you have? How many are paying? Who is paying you the most, and how much do they pay you?**
> 162 registered users, 120 of them in the last 30 days; 122 readings in the last 30 days. One paying customer so far (USD 2.49 credit pack); in-app payments on Android opened this month.

**Do you have revenue?** Yes, under USD 10. [ACTUALIZAR ANTES DE ENVIAR]

**If you are applying with the same idea as a previous batch, did anything change?** No aplica (primera vez).

**If you have already participated or committed to participate in an incubator, accelerator or pre-accelerator program, please tell us about it.**
> No.

---

## Idea

**Why did you pick this idea to work on? Do you have domain expertise in this area? How do you know people need what you're making?**
> [TU HISTORIA: por qué te importa el tarot o la astrología, qué viste en tu entorno o en Colombia.]
>
> What we see in our data: astrology demand is huge and local. Our Arabic Instagram account grew from 20 to over 2,400 followers in one month with no paid promotion, and our Arabic videos get about 2.5x the likes of the same videos in Spanish. Our Arabic Facebook page already has 3x the followers of our Spanish one. Comments ask for things English apps don't offer (abjad numerology, Vedic charts, readings in Hindi). People already pay for this offline, to local astrologers and tarot readers; the apps they could use instead don't speak their language or their tradition.

**Who are your competitors? What do you understand about your business that they don't?**
> Co-Star, The Pattern, Nebula and Sanctuary in the West; AstroTalk and AstroSage in India, which connect users with human astrologers by the minute.
>
> What we understand: (1) the next hundreds of millions of astrology users are not English speakers, and generating readings natively in each language is now cheap enough to serve them at local prices; (2) people trust a character more than an app, so Sibila is a recurring person with a voice, a face and a weekly series, who answers comments in each language; (3) distribution comes from daily short video in local languages, not from App Store ads in the US.

**How do or will you make money? How much could you make?**
> Credit packs (from USD 0.99 for a single reading) and a monthly membership, priced per country, paid by card, PayPal or Google Play (with UPI in India).
>
> **How big this is.** The clearest signal is Astrotalk, which sells chat and call time with human astrologers, mostly in India: it reported about USD 140M in operating revenue in FY25 (₹1,176 crore, up 83% year over year), in one country and through paid human minutes. In the US, 30% of adults consult astrology, tarot or fortune tellers at least once a year (Pew Research, 2025). Research firms size astrology apps at roughly USD 4.7B in 2025 and growing about 20% a year, though their estimates vary widely.
>
> **Bottom-up.** Our users are smartphone owners in India, Latin America, the Middle East, Indonesia and Turkey who already pay for readings offline or by the minute. Our prices today: credit packs at USD 2.49, 5.99 and 12.99, and a membership at USD 4.99 a month. One million paying users spending an average of USD 24 a year (about five months of membership, or a few packs) is USD 24M a year. Because each reading is generated by software and not paid to an astrologer by the minute, most of that is gross margin.

<!-- Fuentes (no van en el formulario):
- Astrotalk FY25: https://startuppedia.in/trending/startup-news/online-astrology-platform-astrotalks-revenue-surges-85-to-rs-1214-crore-in-fy25-11188371 (ingresos operativos ₹1.176,5 crore vs ₹643,5 crore en FY24; a ~84,5 INR/USD ≈ 139M USD)
- Pew 2025: https://www.pewresearch.org/religion/2025/05/21/3-in-10-americans-consult-astrology-tarot-cards-or-fortune-tellers/
- Mercado de apps: https://www.thebusinessresearchcompany.com/report/astrology-app-global-market-report (≈4,75B USD 2025, CAGR ~20 %). Otras firmas dan desde 0,2B hasta 7B: por eso va como «rough».
- Supuesto propio: 24 USD/año por pagador, con los precios de src/lib/creditos.ts (paquetes 2,49 / 5,99 / 12,99 USD; Círculo 4,99 USD/mes). En India los precios locales son menores: si YC pregunta, decir que el promedio mezcla países.
-->

**Which category best applies to your company?** Consumer

**If you had any other ideas you considered applying with, please list them.** [OPCIONAL]

---

## Equity

**Have you formed ANY legal entity yet?** Yes.
> SinVueltas S.A.S., a Colombian simplified stock company incorporated in November 2026. Arcana is its product.

**Please list all legal entities you have and in what state or country each was formed.**
> SinVueltas S.A.S. — Colombia.

**Have you taken any investment yet?** No.
**Are you currently fundraising?** No.

---

## Curious

**What convinced you to apply to Y Combinator? Did someone encourage you to apply?**
> [TU RESPUESTA]

**How did you hear about Y Combinator?** [TU RESPUESTA]

---

## Founders

**Are you technical?** [SÍ/NO, y quién escribe el código.]

**You're applying as a solo founder. Why?**
> [TU RESPUESTA. Idea: «I've built and shipped the whole product myself: web, Android app, payments, automated publishing in three languages. I'm looking for a co-founder focused on growth in India and the Middle East».]

**Please tell us about an impressive thing that you have built or achieved.**
> [TU LOGRO. Puede ser Arcana mismo: un producto en 8 idiomas, con escritura de derecha a izquierda, pagos locales, voz propia y publicación automática en tres idiomas, hecho por una sola persona en unas 10 semanas.]

**Please tell us about the time you most successfully hacked some (non-computer) system to your advantage.**
> [TU HISTORIA]

**Founder video (1 minute):** link no listado de YouTube.

---

## Guion del video del fundador (1 minuto, inglés)

> Hi, I'm [NAME], founder of Arcana, from Bogotá, Colombia.
>
> Arcana is tarot and astrology written natively in eight languages, including Arabic and Hindi.
>
> The big astrology apps are made in English for Western users. But most people who read their horoscope every day live in India, Latin America and the Middle East, and they care about their own traditions: Vedic astrology, Arabic letter numerology, Chinese astrology.
>
> I built Arcana alone: web and Android, local payments, and Sibila, a reader with her own voice who answers people in Spanish, Arabic and Hindi.
>
> We launched ten weeks ago. 162 users from 27 countries, and signups tripled once we started daily videos in local languages.
>
> I want to make Arcana the astrology app for the rest of the world. Thanks.

Duración aproximada: 55 segundos. Grábalo con el celular, mirando a cámara, de un tirón y sin editar. YC prefiere naturalidad a producción.
