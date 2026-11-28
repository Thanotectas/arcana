import type { Idioma } from "@/lib/i18n/idiomas";
import type { Ciclo } from "./calculo";

/** Textos de la calculadora de biorritmo (miarcana.com/biorritmo) en los 8 idiomas. Nunca habla de salud. */
type Grupo = "arriba" | "abajo" | "cambio";

export interface TextosBiorritmo {
  meta: { titulo: string; descripcion: string };
  seccion: string;
  titulo: string;
  intro: string;
  etiquetaFecha: string;
  boton: string;
  hoy: string;
  diasVividos: (n: string) => string;
  ciclos: Record<Ciclo, { nombre: string; desc: string }>;
  estados: { alto: string; bajo: string; cambio: string; subiendo: string; bajando: string };
  consejos: Record<Ciclo, Record<Grupo, string>>;
  general: string;
  mejorDia: string;
  comoFunciona: { titulo: string; parrafos: string[] };
  cta: { titulo: string; texto: string; boton: string; botonNumeros: string };
  aviso: string;
}

export const TEXTOS_BIORRITMO: Record<Idioma, TextosBiorritmo> = {
  es: {
    meta: { titulo: "Calculadora de biorritmo gratis: tu energía, tus emociones y tu mente hoy", descripcion: "Escribe tu fecha de nacimiento y mira tus tres ritmos de hoy, los días de cambio y tu mejor día de las próximas dos semanas. Gratis." },
    seccion: "Herramienta gratis",
    titulo: "Tu biorritmo",
    intro: "Desde el día en que naciste te acompañan tres ritmos: tu energía (23 días), tus emociones (28) y tu mente (33). Mira en qué punto está cada uno hoy.",
    etiquetaFecha: "Tu fecha de nacimiento",
    boton: "Ver mi biorritmo",
    hoy: "Hoy",
    diasVividos: (n) => `Llevas ${n} días de vida`,
    ciclos: {
      energia: { nombre: "Energía", desc: "ganas de moverte, empezar y hacer" },
      emociones: { nombre: "Emociones", desc: "ánimo, sensibilidad y vínculos" },
      mente: { nombre: "Mente", desc: "claridad, ideas y decisiones" },
    },
    estados: { alto: "En lo alto", bajo: "En recarga", cambio: "Día de cambio", subiendo: "Subiendo", bajando: "Bajando" },
    consejos: {
      energia: { arriba: "Buen momento para empezar lo que vienes aplazando.", abajo: "Ve a tu ritmo: termina pendientes antes de abrir frentes nuevos.", cambio: "Tu energía cambia de mitad: escúchate y no te exijas de más." },
      emociones: { arriba: "Día bonito para conversar, reconciliar y compartir.", abajo: "Date espacio y elige con calma las palabras.", cambio: "Puedes sentirte más sensible: no tomes nada muy a pecho hoy." },
      mente: { arriba: "Buen día para estudiar, planear y decidir.", abajo: "Revisa más que lo que crees: mejor repasar que estrenar.", cambio: "Tu mente cambia de mitad: si puedes, deja la decisión grande para mañana." },
    },
    general: "Tu día en general",
    mejorDia: "Tu mejor día de las próximas dos semanas",
    comoFunciona: {
      titulo: "¿Cómo funciona el biorritmo?",
      parrafos: [
        "El biorritmo nació a comienzos del siglo XX con Wilhelm Fliess y Hermann Swoboda: tres ciclos que empiezan el día en que naces y suben y bajan como olas, cada uno con su propio largo.",
        "Cuando una onda está arriba, ese aspecto fluye con más facilidad; cuando está abajo, es tiempo de recargar. Los días en que cruza la mitad son días de cambio, más sensibles.",
        "Tómalo como un ritmo para conocerte y organizar tu semana, no como una regla: tú decides siempre.",
      ],
    },
    cta: { titulo: "¿Quieres saber qué trae tu año?", texto: "Tu número de vida, tu año personal y lo que dicen tus fechas, en una lectura completa de numerología.", boton: "Mi numerología", botonNumeros: "Mis números" },
    aviso: "El biorritmo es una herramienta de reflexión: no mide ni predice la salud.",
  },
  en: {
    meta: { titulo: "Free biorhythm calculator: your energy, emotions and mind today", descripcion: "Enter your birth date to see your three rhythms today, your change days and your best day of the next two weeks. Free." },
    seccion: "Free tool",
    titulo: "Your biorhythm",
    intro: "Since the day you were born, three rhythms have been with you: your energy (23 days), your emotions (28) and your mind (33). See where each one is today.",
    etiquetaFecha: "Your birth date",
    boton: "See my biorhythm",
    hoy: "Today",
    diasVividos: (n) => `You have lived ${n} days`,
    ciclos: {
      energia: { nombre: "Energy", desc: "drive to move, start and do" },
      emociones: { nombre: "Emotions", desc: "mood, sensitivity and bonds" },
      mente: { nombre: "Mind", desc: "clarity, ideas and decisions" },
    },
    estados: { alto: "At its peak", bajo: "Recharging", cambio: "Change day", subiendo: "Rising", bajando: "Falling" },
    consejos: {
      energia: { arriba: "A good moment to start what you've been putting off.", abajo: "Go at your own pace: finish pending things before opening new ones.", cambio: "Your energy is switching halves: listen to yourself and don't push too hard." },
      emociones: { arriba: "A lovely day to talk, make peace and share.", abajo: "Give yourself space and choose your words calmly.", cambio: "You may feel more sensitive: don't take things too personally today." },
      mente: { arriba: "A good day to study, plan and decide.", abajo: "Review more than you create: better to go over than to start fresh.", cambio: "Your mind is switching halves: if you can, leave the big decision for tomorrow." },
    },
    general: "Your day overall",
    mejorDia: "Your best day of the next two weeks",
    comoFunciona: {
      titulo: "How does biorhythm work?",
      parrafos: [
        "Biorhythm was born in the early 20th century with Wilhelm Fliess and Hermann Swoboda: three cycles that begin the day you are born and rise and fall like waves, each with its own length.",
        "When a wave is up, that side of you flows more easily; when it's down, it's time to recharge. The days it crosses the middle are change days, more sensitive.",
        "Take it as a rhythm to know yourself and plan your week, not as a rule: you always decide.",
      ],
    },
    cta: { titulo: "Want to know what your year brings?", texto: "Your life path number, your personal year and what your dates say, in a full numerology reading.", boton: "My numerology", botonNumeros: "My numbers" },
    aviso: "Biorhythm is a tool for reflection: it does not measure or predict health.",
  },
  pt: {
    meta: { titulo: "Calculadora de biorritmo grátis: sua energia, emoções e mente hoje", descripcion: "Digite sua data de nascimento e veja seus três ritmos de hoje, os dias de mudança e seu melhor dia das próximas duas semanas. Grátis." },
    seccion: "Ferramenta grátis",
    titulo: "Seu biorritmo",
    intro: "Desde o dia em que você nasceu, três ritmos te acompanham: sua energia (23 dias), suas emoções (28) e sua mente (33). Veja em que ponto está cada um hoje.",
    etiquetaFecha: "Sua data de nascimento",
    boton: "Ver meu biorritmo",
    hoy: "Hoje",
    diasVividos: (n) => `Você já viveu ${n} dias`,
    ciclos: {
      energia: { nombre: "Energia", desc: "vontade de se mover, começar e fazer" },
      emociones: { nombre: "Emoções", desc: "ânimo, sensibilidade e vínculos" },
      mente: { nombre: "Mente", desc: "clareza, ideias e decisões" },
    },
    estados: { alto: "No alto", bajo: "Recarregando", cambio: "Dia de mudança", subiendo: "Subindo", bajando: "Descendo" },
    consejos: {
      energia: { arriba: "Bom momento para começar o que você vem adiando.", abajo: "Vá no seu ritmo: termine pendências antes de abrir novas frentes.", cambio: "Sua energia muda de metade: escute-se e não se cobre demais." },
      emociones: { arriba: "Dia bonito para conversar, fazer as pazes e compartilhar.", abajo: "Dê-se espaço e escolha as palavras com calma.", cambio: "Você pode se sentir mais sensível: não leve nada muito a sério hoje." },
      mente: { arriba: "Bom dia para estudar, planejar e decidir.", abajo: "Revise mais do que cria: melhor repassar do que estrear.", cambio: "Sua mente muda de metade: se puder, deixe a decisão grande para amanhã." },
    },
    general: "Seu dia em geral",
    mejorDia: "Seu melhor dia das próximas duas semanas",
    comoFunciona: {
      titulo: "Como funciona o biorritmo?",
      parrafos: [
        "O biorritmo nasceu no começo do século XX com Wilhelm Fliess e Hermann Swoboda: três ciclos que começam no dia em que você nasce e sobem e descem como ondas, cada um com seu próprio tamanho.",
        "Quando uma onda está em cima, esse aspecto flui com mais facilidade; quando está embaixo, é hora de recarregar. Os dias em que ela cruza o meio são dias de mudança, mais sensíveis.",
        "Veja como um ritmo para se conhecer e organizar sua semana, não como uma regra: você sempre decide.",
      ],
    },
    cta: { titulo: "Quer saber o que seu ano traz?", texto: "Seu número de vida, seu ano pessoal e o que dizem suas datas, numa leitura completa de numerologia.", boton: "Minha numerologia", botonNumeros: "Meus números" },
    aviso: "O biorritmo é uma ferramenta de reflexão: não mede nem prevê a saúde.",
  },
  fr: {
    meta: { titulo: "Calcul de biorythme gratuit : ton énergie, tes émotions et ton esprit aujourd'hui", descripcion: "Entre ta date de naissance et vois tes trois rythmes du jour, tes jours de changement et ton meilleur jour des deux prochaines semaines. Gratuit." },
    seccion: "Outil gratuit",
    titulo: "Ton biorythme",
    intro: "Depuis le jour de ta naissance, trois rythmes t'accompagnent : ton énergie (23 jours), tes émotions (28) et ton esprit (33). Vois où en est chacun aujourd'hui.",
    etiquetaFecha: "Ta date de naissance",
    boton: "Voir mon biorythme",
    hoy: "Aujourd'hui",
    diasVividos: (n) => `Tu as vécu ${n} jours`,
    ciclos: {
      energia: { nombre: "Énergie", desc: "envie de bouger, de commencer et de faire" },
      emociones: { nombre: "Émotions", desc: "humeur, sensibilité et liens" },
      mente: { nombre: "Esprit", desc: "clarté, idées et décisions" },
    },
    estados: { alto: "Au sommet", bajo: "En recharge", cambio: "Jour de changement", subiendo: "En hausse", bajando: "En baisse" },
    consejos: {
      energia: { arriba: "Bon moment pour commencer ce que tu repousses.", abajo: "Va à ton rythme : termine ce qui est en cours avant d'ouvrir de nouveaux chantiers.", cambio: "Ton énergie change de moitié : écoute-toi et ne force pas." },
      emociones: { arriba: "Belle journée pour parler, se réconcilier et partager.", abajo: "Donne-toi de l'espace et choisis tes mots avec calme.", cambio: "Tu peux te sentir plus sensible : ne prends rien trop à cœur aujourd'hui." },
      mente: { arriba: "Bonne journée pour étudier, planifier et décider.", abajo: "Révise plus que tu ne crées : mieux vaut reprendre que commencer.", cambio: "Ton esprit change de moitié : si tu peux, garde la grande décision pour demain." },
    },
    general: "Ta journée en général",
    mejorDia: "Ton meilleur jour des deux prochaines semaines",
    comoFunciona: {
      titulo: "Comment fonctionne le biorythme ?",
      parrafos: [
        "Le biorythme est né au début du XXe siècle avec Wilhelm Fliess et Hermann Swoboda : trois cycles qui commencent le jour de ta naissance et montent et descendent comme des vagues, chacun avec sa propre longueur.",
        "Quand une vague est en haut, cet aspect coule plus facilement ; quand elle est en bas, c'est le moment de recharger. Les jours où elle croise le milieu sont des jours de changement, plus sensibles.",
        "Vois-le comme un rythme pour te connaître et organiser ta semaine, pas comme une règle : c'est toujours toi qui décides.",
      ],
    },
    cta: { titulo: "Tu veux savoir ce que ton année t'apporte ?", texto: "Ton chemin de vie, ton année personnelle et ce que disent tes dates, dans une lecture complète de numérologie.", boton: "Ma numérologie", botonNumeros: "Mes nombres" },
    aviso: "Le biorythme est un outil de réflexion : il ne mesure ni ne prédit la santé.",
  },
  tr: {
    meta: { titulo: "Ücretsiz bioritim hesaplama: bugün enerjin, duyguların ve zihnin", descripcion: "Doğum tarihini yaz; bugünkü üç ritmini, değişim günlerini ve önümüzdeki iki haftanın en iyi gününü gör. Ücretsiz." },
    seccion: "Ücretsiz araç",
    titulo: "Bioritmin",
    intro: "Doğduğun günden beri üç ritim seninle: enerjin (23 gün), duyguların (28) ve zihnin (33). Bugün her birinin nerede olduğunu gör.",
    etiquetaFecha: "Doğum tarihin",
    boton: "Bioritmimi gör",
    hoy: "Bugün",
    diasVividos: (n) => `${n} gündür yaşıyorsun`,
    ciclos: {
      energia: { nombre: "Enerji", desc: "harekete geçme, başlama ve yapma isteği" },
      emociones: { nombre: "Duygular", desc: "ruh hali, hassasiyet ve bağlar" },
      mente: { nombre: "Zihin", desc: "berraklık, fikirler ve kararlar" },
    },
    estados: { alto: "Zirvede", bajo: "Dinleniyor", cambio: "Değişim günü", subiendo: "Yükseliyor", bajando: "Düşüyor" },
    consejos: {
      energia: { arriba: "Ertelediğin şeye başlamak için iyi bir an.", abajo: "Kendi temponda git: yenilerine başlamadan önce yarım kalanları bitir.", cambio: "Enerjin yarı değiştiriyor: kendini dinle ve fazla zorlama." },
      emociones: { arriba: "Konuşmak, barışmak ve paylaşmak için güzel bir gün.", abajo: "Kendine alan tanı ve sözlerini sakin seç.", cambio: "Daha hassas hissedebilirsin: bugün hiçbir şeyi fazla kafana takma." },
      mente: { arriba: "Çalışmak, plan yapmak ve karar vermek için iyi bir gün.", abajo: "Yeni şeyler yerine gözden geçir: tekrar etmek başlamaktan iyidir.", cambio: "Zihnin yarı değiştiriyor: mümkünse büyük kararı yarına bırak." },
    },
    general: "Genel olarak günün",
    mejorDia: "Önümüzdeki iki haftanın en iyi günü",
    comoFunciona: {
      titulo: "Bioritim nasıl çalışır?",
      parrafos: [
        "Bioritim 20. yüzyılın başında Wilhelm Fliess ve Hermann Swoboda ile doğdu: doğduğun gün başlayan ve dalga gibi inip çıkan, her birinin kendi uzunluğu olan üç döngü.",
        "Bir dalga yukarıdayken o yönün daha kolay akar; aşağıdayken dinlenme zamanıdır. Ortayı geçtiği günler değişim günleridir, daha hassastır.",
        "Bunu kendini tanımak ve haftanı düzenlemek için bir ritim olarak gör, kural olarak değil: karar her zaman senin.",
      ],
    },
    cta: { titulo: "Yılının sana ne getirdiğini merak mı ediyorsun?", texto: "Yaşam yolu sayın, kişisel yılın ve tarihlerinin anlattıkları, tam bir numeroloji yorumunda.", boton: "Numerolojim", botonNumeros: "Sayılarım" },
    aviso: "Bioritim bir düşünme aracıdır: sağlığı ölçmez ve öngörmez.",
  },
  ar: {
    meta: { titulo: "حاسبة الإيقاع الحيوي مجانًا: طاقتك ومشاعرك وذهنك اليوم", descripcion: "اكتب تاريخ ميلادك وشاهد إيقاعاتك الثلاثة اليوم، وأيام التحوّل، وأفضل يوم لك في الأسبوعين القادمين. مجانًا." },
    seccion: "أداة مجانية",
    titulo: "إيقاعك الحيوي",
    intro: "منذ يوم ميلادك ترافقك ثلاثة إيقاعات: طاقتك (23 يومًا)، ومشاعرك (28)، وذهنك (33). انظر أين يقف كل واحد منها اليوم.",
    etiquetaFecha: "تاريخ ميلادك",
    boton: "اعرض إيقاعي",
    hoy: "اليوم",
    diasVividos: (n) => `عشتَ ${n} يومًا`,
    ciclos: {
      energia: { nombre: "الطاقة", desc: "الرغبة في الحركة والبدء والعمل" },
      emociones: { nombre: "المشاعر", desc: "المزاج والحساسية والعلاقات" },
      mente: { nombre: "الذهن", desc: "الوضوح والأفكار والقرارات" },
    },
    estados: { alto: "في القمة", bajo: "وقت الشحن", cambio: "يوم تحوّل", subiendo: "في صعود", bajando: "في نزول" },
    consejos: {
      energia: { arriba: "وقت جميل لتبدأ ما كنت تؤجّله.", abajo: "امشِ على مهلك: أنهِ ما بدأته قبل أن تفتح أبوابًا جديدة.", cambio: "طاقتك تتحوّل إلى نصفها الآخر: استمع لنفسك ولا تُثقل عليها." },
      emociones: { arriba: "يوم جميل للحديث والمصالحة والمشاركة.", abajo: "امنح نفسك مساحة، واختر كلماتك بهدوء.", cambio: "قد تكون أكثر حساسية اليوم: لا تأخذ الأمور على قلبك كثيرًا." },
      mente: { arriba: "يوم جيد للدراسة والتخطيط واتخاذ القرار.", abajo: "راجِع أكثر مما تبدأ: المراجعة اليوم أفضل من الجديد.", cambio: "ذهنك يتحوّل إلى نصفه الآخر: إن استطعت، أجّل القرار الكبير إلى الغد." },
    },
    general: "يومك بشكل عام",
    mejorDia: "أفضل يوم لك في الأسبوعين القادمين",
    comoFunciona: {
      titulo: "كيف يعمل الإيقاع الحيوي؟",
      parrafos: [
        "وُلد الإيقاع الحيوي في بداية القرن العشرين مع فيلهلم فليس وهيرمان سوبودا: ثلاث دورات تبدأ يوم ميلادك، وتصعد وتنزل مثل الأمواج، ولكل منها طولها.",
        "حين تكون الموجة في الأعلى يجري ذلك الجانب منك بسهولة أكبر، وحين تكون في الأسفل فهو وقت الشحن. والأيام التي تعبر فيها المنتصف أيام تحوّل، أكثر حساسية.",
        "خذه إيقاعًا لتعرف نفسك وتنظّم أسبوعك، لا قاعدة: القرار دائمًا لك.",
      ],
    },
    cta: { titulo: "هل تريد أن تعرف ما تحمله لك سنتك؟", texto: "رقم حياتك، وسنتك الشخصية، وما تقوله تواريخك، في قراءة كاملة لعلم الأرقام.", boton: "قراءة أرقامي", botonNumeros: "أرقامي" },
    aviso: "الإيقاع الحيوي أداة للتأمل: لا يقيس الصحة ولا يتنبأ بها.",
  },
  id: {
    meta: { titulo: "Kalkulator bioritme gratis: energi, emosi, dan pikiranmu hari ini", descripcion: "Masukkan tanggal lahirmu dan lihat tiga ritmemu hari ini, hari-hari perubahan, dan hari terbaikmu dua minggu ke depan. Gratis." },
    seccion: "Alat gratis",
    titulo: "Bioritmemu",
    intro: "Sejak hari kamu lahir, tiga ritme menemanimu: energimu (23 hari), emosimu (28), dan pikiranmu (33). Lihat di titik mana masing-masing hari ini.",
    etiquetaFecha: "Tanggal lahirmu",
    boton: "Lihat bioritmeku",
    hoy: "Hari ini",
    diasVividos: (n) => `Kamu sudah hidup ${n} hari`,
    ciclos: {
      energia: { nombre: "Energi", desc: "semangat bergerak, memulai, dan berbuat" },
      emociones: { nombre: "Emosi", desc: "suasana hati, kepekaan, dan hubungan" },
      mente: { nombre: "Pikiran", desc: "kejernihan, ide, dan keputusan" },
    },
    estados: { alto: "Di puncak", bajo: "Mengisi ulang", cambio: "Hari perubahan", subiendo: "Naik", bajando: "Turun" },
    consejos: {
      energia: { arriba: "Saat yang baik untuk memulai yang selama ini kamu tunda.", abajo: "Ikuti iramamu: selesaikan yang tertunda sebelum memulai yang baru.", cambio: "Energimu berganti fase: dengarkan dirimu dan jangan memaksa." },
      emociones: { arriba: "Hari yang indah untuk mengobrol, berdamai, dan berbagi.", abajo: "Beri dirimu ruang dan pilih kata dengan tenang.", cambio: "Kamu mungkin lebih peka: jangan terlalu memasukkan ke hati hari ini." },
      mente: { arriba: "Hari yang baik untuk belajar, merencanakan, dan memutuskan.", abajo: "Lebih baik meninjau daripada memulai yang baru.", cambio: "Pikiranmu berganti fase: kalau bisa, tunda keputusan besar sampai besok." },
    },
    general: "Harimu secara umum",
    mejorDia: "Hari terbaikmu dua minggu ke depan",
    comoFunciona: {
      titulo: "Bagaimana bioritme bekerja?",
      parrafos: [
        "Bioritme lahir di awal abad ke-20 bersama Wilhelm Fliess dan Hermann Swoboda: tiga siklus yang dimulai pada hari kamu lahir dan naik turun seperti gelombang, masing-masing dengan panjangnya sendiri.",
        "Saat gelombang di atas, sisi itu mengalir lebih mudah; saat di bawah, saatnya mengisi ulang. Hari-hari saat ia melewati tengah adalah hari perubahan, lebih peka.",
        "Anggap ini ritme untuk mengenal diri dan mengatur minggumu, bukan aturan: kamu selalu yang memutuskan.",
      ],
    },
    cta: { titulo: "Ingin tahu apa yang dibawa tahunmu?", texto: "Angka jalan hidupmu, tahun pribadimu, dan apa kata tanggal-tanggalmu, dalam bacaan numerologi lengkap.", boton: "Numerologiku", botonNumeros: "Angka-angkaku" },
    aviso: "Bioritme adalah alat refleksi: tidak mengukur atau meramalkan kesehatan.",
  },
  hi: {
    meta: { titulo: "मुफ़्त बायोरिदम कैलकुलेटर: आज आपकी ऊर्जा, भावनाएँ और मन", descripcion: "अपनी जन्म तिथि लिखिए और देखिए आज आपकी तीन लय, बदलाव के दिन और अगले दो हफ़्तों का आपका सबसे अच्छा दिन। मुफ़्त।" },
    seccion: "मुफ़्त टूल",
    titulo: "आपका बायोरिदम",
    intro: "जन्म के दिन से तीन लय आपके साथ हैं: आपकी ऊर्जा (23 दिन), आपकी भावनाएँ (28) और आपका मन (33)। देखिए आज हर एक कहाँ है।",
    etiquetaFecha: "आपकी जन्म तिथि",
    boton: "मेरा बायोरिदम देखें",
    hoy: "आज",
    diasVividos: (n) => `आप ${n} दिन जी चुके हैं`,
    ciclos: {
      energia: { nombre: "ऊर्जा", desc: "चलने, शुरू करने और करने की इच्छा" },
      emociones: { nombre: "भावनाएँ", desc: "मनोदशा, संवेदनशीलता और रिश्ते" },
      mente: { nombre: "मन", desc: "स्पष्टता, विचार और फ़ैसले" },
    },
    estados: { alto: "चरम पर", bajo: "रिचार्ज", cambio: "बदलाव का दिन", subiendo: "बढ़ रहा", bajando: "घट रहा" },
    consejos: {
      energia: { arriba: "जो टाल रहे थे उसे शुरू करने का अच्छा समय।", abajo: "अपनी गति से चलिए: नया शुरू करने से पहले अधूरे काम पूरे कीजिए।", cambio: "आपकी ऊर्जा आधा बदल रही है: ख़ुद को सुनिए और ज़्यादा ज़ोर मत डालिए।" },
      emociones: { arriba: "बात करने, सुलह करने और बाँटने के लिए सुंदर दिन।", abajo: "ख़ुद को जगह दीजिए और शब्द शांति से चुनिए।", cambio: "आप ज़्यादा संवेदनशील महसूस कर सकते हैं: आज बातों को दिल पर मत लीजिए।" },
      mente: { arriba: "पढ़ने, योजना बनाने और फ़ैसला करने के लिए अच्छा दिन।", abajo: "नया शुरू करने से बेहतर है दोहराना।", cambio: "आपका मन आधा बदल रहा है: हो सके तो बड़ा फ़ैसला कल पर छोड़िए।" },
    },
    general: "कुल मिलाकर आपका दिन",
    mejorDia: "अगले दो हफ़्तों का आपका सबसे अच्छा दिन",
    comoFunciona: {
      titulo: "बायोरिदम कैसे काम करता है?",
      parrafos: [
        "बायोरिदम बीसवीं सदी की शुरुआत में विल्हेम फ़्लीस और हरमन स्वोबोडा से आया: तीन चक्र जो जन्म के दिन शुरू होते हैं और लहरों की तरह ऊपर-नीचे होते हैं, हर एक की अपनी लंबाई।",
        "जब लहर ऊपर हो, वह पहलू आसानी से बहता है; जब नीचे हो, रिचार्ज का समय है। जिन दिनों वह बीच को पार करती है, वे बदलाव के दिन हैं, ज़्यादा संवेदनशील।",
        "इसे ख़ुद को जानने और हफ़्ता व्यवस्थित करने की लय मानिए, नियम नहीं: फ़ैसला हमेशा आपका।",
      ],
    },
    cta: { titulo: "जानना चाहते हैं आपका साल क्या लाएगा?", texto: "आपका मूलांक, आपका व्यक्तिगत वर्ष और आपकी तारीख़ें क्या कहती हैं, पूरी अंकज्योतिष रीडिंग में।", boton: "मेरा अंकज्योतिष", botonNumeros: "मेरे अंक" },
    aviso: "बायोरिदम चिंतन का एक साधन है: यह स्वास्थ्य को न मापता है, न भविष्यवाणी करता है।",
  },
};
