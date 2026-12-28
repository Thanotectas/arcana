import type { Idioma } from "@/lib/i18n/idiomas";

/** Intenciones del endulzamiento (cambian la frase de la cinta de abajo y el enfoque de Sibila). */
export const INTENCIONES_ENDULZAMIENTO = ["dulzura", "reconciliacion", "armonia"] as const;
export type IntencionEndulzamiento = (typeof INTENCIONES_ENDULZAMIENTO)[number];

/** Número de frases rituales del lazo (las mismas posiciones en todos los idiomas). */
export const FRASES_LAZO = 3;

export function esIntencionEndulzamiento(v: unknown): v is IntencionEndulzamiento {
  return typeof v === "string" && (INTENCIONES_ENDULZAMIENTO as readonly string[]).includes(v);
}

/** Lo que va escrito dentro de la imagen. */
export interface TextosImagen {
  etiqueta: string;
  titulo: string;
  /** Une los dos nombres: «Ana y Luis». */
  y: string;
  /** Cada frase del lazo va partida en dos: una mitad a cada lado del moño. */
  frases: [string, string][];
  /** Cinta de abajo, según la intención. */
  cinta: Record<IntencionEndulzamiento, string>;
  /** {fecha}: el próximo viernes. */
  cita: string;
  pasos: [string, string];
}

export interface TextosEndulzamiento {
  seccion: string;
  titulo: string;
  intro: string;
  descripcionMeta: string;
  pasos: string[];
  foto: string;
  fotoAyuda: string;
  nombre1: string;
  nombre2: string;
  nombresAyuda: string;
  intencion: string;
  intenciones: Record<IntencionEndulzamiento, string>;
  frase: string;
  hacer: string;
  haciendo: string;
  privacidad: string;
  marco: string;
  comoTitulo: string;
  comoTexto: string;
  tuImagen: string;
  descargar: string;
  imprimir: string;
  errores: { foto: string; formato: string; tamano: string; subir: string; imagen: string };
  imagen: TextosImagen;
}

export const TEXTOS_ENDULZAMIENTO: Record<Idioma, TextosEndulzamiento> = {
  es: {
    seccion: "Endulzamiento · ritual de dulzura",
    titulo: "Endulzamiento con tu foto",
    intro: "El endulzamiento es el ritual popular de la miel: se pide dulzura, calma y armonía para una relación. Sube una foto de los dos y Sibila te prepara la imagen del ritual con su lazo rojo, la frase y tu día para hacerlo.",
    descripcionMeta: "Endulzamiento virtual con tu foto: Sibila prepara la imagen del ritual con lazo rojo, miel, velas y la frase de dulzura, y te dice qué día hacerlo.",
    pasos: ["Elige una foto de los dos, de frente y con buena luz.", "Escribe los nombres (si quieres) y elige la intención.", "Recibe tu imagen, la frase y el día para encender tu vela."],
    foto: "Foto de los dos",
    fotoAyuda: "JPG, PNG o WEBP, hasta 4 MB. Puede ser la foto de una pareja o solo la tuya.",
    nombre1: "Tu nombre (opcional)",
    nombre2: "El otro nombre (opcional)",
    nombresAyuda: "Van escritos bajo el título de la imagen.",
    intencion: "¿Qué quieres pedir?",
    intenciones: { dulzura: "Más dulzura y paz", reconciliacion: "Reconciliación", armonia: "Armonía entre los dos" },
    frase: "Frase del lazo",
    hacer: "Preparar mi endulzamiento",
    haciendo: "Sibila está preparando tu ritual…",
    privacidad: "Tu foto queda privada: solo tú ves la imagen del ritual.",
    marco: "Es un ritual simbólico de intención, para el bien de los dos: no promete resultados ni sirve para torcer la voluntad de nadie.",
    comoTitulo: "Qué es un endulzamiento",
    comoTexto: "En la tradición popular latinoamericana, el endulzamiento usa la miel como símbolo: así como la miel es dulce, se pide que la relación lo sea. La foto hace de «testigo» (lo que representa a las personas), el lazo rojo une y la vela rosada acompaña la intención. El viernes es el día de Venus, el planeta del amor. Puedes hacerlo con la imagen en tu celular o imprimirla y guardarla con tu cinta roja.",
    tuImagen: "Tu endulzamiento",
    descargar: "Descargar la imagen",
    imprimir: "Si quieres, imprímela y guárdala junto a tu cinta roja.",
    errores: { foto: "Sube una foto para el ritual.", formato: "La foto debe ser JPG, PNG o WEBP.", tamano: "La foto pesa más de 4 MB.", subir: "No pudimos subir la foto. Intenta de nuevo.", imagen: "No pudimos preparar la imagen. Intenta con otra foto." },
    imagen: {
      etiqueta: "ENDULZAMIENTO",
      titulo: "Ritual de dulzura para dos",
      y: " y ",
      frases: [["Como la miel es dulce", "así sea nuestro amor"], ["Dulce como la miel", "firme como este lazo"], ["Miel en tus labios", "paz en tu corazón"]],
      cinta: { dulzura: "«Que nuestro amor sea dulce y en paz»", reconciliacion: "«Que volvamos a encontrarnos con dulzura»", armonia: "«Que entre nosotros reine la armonía»" },
      cita: "Tu cita: {fecha}, día de Venus",
      pasos: ["Enciende una vela rosada, anuda una cinta roja", "y repite tu intención"],
    },
  },
  en: {
    seccion: "Honey ritual · sweetening",
    titulo: "Sweetening ritual with your photo",
    intro: "A sweetening is the folk honey ritual: you ask for sweetness, calm and harmony in a relationship. Upload a photo of the two of you and Sibila prepares your ritual image with its red ribbon, the phrase and your day to do it.",
    descripcionMeta: "Virtual sweetening ritual with your photo: Sibila prepares the ritual image with a red ribbon, honey, candles and the sweetening phrase, and tells you which day to do it.",
    pasos: ["Choose a photo of the two of you, facing the camera, in good light.", "Write the names (optional) and choose your intention.", "Get your image, the phrase and the day to light your candle."],
    foto: "Photo of the two of you",
    fotoAyuda: "JPG, PNG or WEBP, up to 4 MB. It can be a couple photo or just yours.",
    nombre1: "Your name (optional)",
    nombre2: "The other name (optional)",
    nombresAyuda: "They are written under the title of the image.",
    intencion: "What do you want to ask for?",
    intenciones: { dulzura: "More sweetness and peace", reconciliacion: "Reconciliation", armonia: "Harmony between you" },
    frase: "Ribbon phrase",
    hacer: "Prepare my sweetening",
    haciendo: "Sibila is preparing your ritual…",
    privacidad: "Your photo stays private: only you can see the ritual image.",
    marco: "It is a symbolic intention ritual, for the good of both: it promises no results and is never meant to bend anyone's will.",
    comoTitulo: "What a sweetening is",
    comoTexto: "In Latin American folk tradition, a sweetening uses honey as a symbol: just as honey is sweet, you ask for the relationship to be sweet. The photo is the «witness» (what represents the people), the red ribbon unites and the pink candle carries the intention. Friday is Venus day, the planet of love. You can do it with the image on your phone or print it and keep it with your red ribbon.",
    tuImagen: "Your sweetening",
    descargar: "Download the image",
    imprimir: "If you like, print it and keep it with your red ribbon.",
    errores: { foto: "Upload a photo for the ritual.", formato: "The photo must be JPG, PNG or WEBP.", tamano: "The photo is larger than 4 MB.", subir: "We couldn't upload the photo. Please try again.", imagen: "We couldn't prepare the image. Try another photo." },
    imagen: {
      etiqueta: "HONEY RITUAL",
      titulo: "A sweetening ritual for two",
      y: " & ",
      frases: [["As honey is sweet", "so be our love"], ["Sweet as honey", "strong as this ribbon"], ["Honey on your lips", "peace in your heart"]],
      cinta: { dulzura: "“May our love be sweet and at peace”", reconciliacion: "“May we find each other again, gently”", armonia: "“May harmony live between us”" },
      cita: "Your date: {fecha}, Venus day",
      pasos: ["Light a pink candle, tie a red ribbon", "and repeat your intention"],
    },
  },
  pt: {
    seccion: "Adoçamento · ritual de doçura",
    titulo: "Adoçamento com a sua foto",
    intro: "O adoçamento é o ritual popular do mel: pede-se doçura, calma e harmonia para uma relação. Envie uma foto de vocês dois e Sibila prepara a imagem do ritual com a fita vermelha, a frase e o seu dia para fazê-lo.",
    descripcionMeta: "Adoçamento virtual com a sua foto: Sibila prepara a imagem do ritual com fita vermelha, mel, velas e a frase de doçura, e diz em que dia fazê-lo.",
    pasos: ["Escolha uma foto de vocês dois, de frente e com boa luz.", "Escreva os nomes (se quiser) e escolha a intenção.", "Receba a imagem, a frase e o dia para acender a sua vela."],
    foto: "Foto de vocês dois",
    fotoAyuda: "JPG, PNG ou WEBP, até 4 MB. Pode ser a foto de um casal ou só a sua.",
    nombre1: "Seu nome (opcional)",
    nombre2: "O outro nome (opcional)",
    nombresAyuda: "Vão escritos sob o título da imagem.",
    intencion: "O que você quer pedir?",
    intenciones: { dulzura: "Mais doçura e paz", reconciliacion: "Reconciliação", armonia: "Harmonia entre os dois" },
    frase: "Frase da fita",
    hacer: "Preparar meu adoçamento",
    haciendo: "Sibila está preparando o seu ritual…",
    privacidad: "Sua foto fica privada: só você vê a imagem do ritual.",
    marco: "É um ritual simbólico de intenção, para o bem dos dois: não promete resultados nem serve para dobrar a vontade de ninguém.",
    comoTitulo: "O que é um adoçamento",
    comoTexto: "Na tradição popular, o adoçamento usa o mel como símbolo: assim como o mel é doce, pede-se que a relação também seja. A foto é a «testemunha» (o que representa as pessoas), a fita vermelha une e a vela rosa acompanha a intenção. A sexta-feira é o dia de Vênus, o planeta do amor. Você pode fazê-lo com a imagem no celular ou imprimi-la e guardá-la com a sua fita vermelha.",
    tuImagen: "Seu adoçamento",
    descargar: "Baixar a imagem",
    imprimir: "Se quiser, imprima e guarde junto com a sua fita vermelha.",
    errores: { foto: "Envie uma foto para o ritual.", formato: "A foto deve ser JPG, PNG ou WEBP.", tamano: "A foto tem mais de 4 MB.", subir: "Não conseguimos enviar a foto. Tente de novo.", imagen: "Não conseguimos preparar a imagem. Tente com outra foto." },
    imagen: {
      etiqueta: "ADOÇAMENTO",
      titulo: "Ritual de doçura para dois",
      y: " e ",
      frases: [["Como o mel é doce", "assim seja o nosso amor"], ["Doce como o mel", "firme como esta fita"], ["Mel nos teus lábios", "paz no teu coração"]],
      cinta: { dulzura: "«Que o nosso amor seja doce e em paz»", reconciliacion: "«Que voltemos a nos encontrar com doçura»", armonia: "«Que entre nós reine a harmonia»" },
      cita: "Seu dia: {fecha}, dia de Vênus",
      pasos: ["Acenda uma vela rosa, amarre uma fita vermelha", "e repita a sua intenção"],
    },
  },
  fr: {
    seccion: "Adoucissement · rituel de douceur",
    titulo: "Adoucissement avec ta photo",
    intro: "L'adoucissement est le rituel populaire du miel : on demande douceur, calme et harmonie pour une relation. Envoie une photo de vous deux et Sibila prépare l'image du rituel avec son ruban rouge, la phrase et ton jour pour le faire.",
    descripcionMeta: "Adoucissement virtuel avec ta photo : Sibila prépare l'image du rituel avec ruban rouge, miel, bougies et la phrase de douceur, et te dit quel jour le faire.",
    pasos: ["Choisis une photo de vous deux, de face et bien éclairée.", "Écris les prénoms (si tu veux) et choisis l'intention.", "Reçois ton image, la phrase et le jour pour allumer ta bougie."],
    foto: "Photo de vous deux",
    fotoAyuda: "JPG, PNG ou WEBP, jusqu'à 4 Mo. Une photo de couple ou seulement la tienne.",
    nombre1: "Ton prénom (facultatif)",
    nombre2: "L'autre prénom (facultatif)",
    nombresAyuda: "Ils sont écrits sous le titre de l'image.",
    intencion: "Que veux-tu demander ?",
    intenciones: { dulzura: "Plus de douceur et de paix", reconciliacion: "Réconciliation", armonia: "Harmonie entre vous deux" },
    frase: "Phrase du ruban",
    hacer: "Préparer mon adoucissement",
    haciendo: "Sibila prépare ton rituel…",
    privacidad: "Ta photo reste privée : toi seul·e vois l'image du rituel.",
    marco: "C'est un rituel symbolique d'intention, pour le bien des deux : il ne promet aucun résultat et ne sert jamais à forcer la volonté de quelqu'un.",
    comoTitulo: "Qu'est-ce qu'un adoucissement",
    comoTexto: "Dans la tradition populaire latino-américaine, l'adoucissement utilise le miel comme symbole : comme le miel est doux, on demande que la relation le soit aussi. La photo est le « témoin » (ce qui représente les personnes), le ruban rouge unit et la bougie rose accompagne l'intention. Le vendredi est le jour de Vénus, la planète de l'amour. Tu peux le faire avec l'image sur ton téléphone ou l'imprimer et la garder avec ton ruban rouge.",
    tuImagen: "Ton adoucissement",
    descargar: "Télécharger l'image",
    imprimir: "Si tu veux, imprime-la et garde-la avec ton ruban rouge.",
    errores: { foto: "Envoie une photo pour le rituel.", formato: "La photo doit être en JPG, PNG ou WEBP.", tamano: "La photo dépasse 4 Mo.", subir: "Impossible d'envoyer la photo. Réessaie.", imagen: "Impossible de préparer l'image. Essaie avec une autre photo." },
    imagen: {
      etiqueta: "ADOUCISSEMENT",
      titulo: "Rituel de douceur à deux",
      y: " et ",
      frases: [["Comme le miel est doux", "ainsi soit notre amour"], ["Doux comme le miel", "solide comme ce ruban"], ["Du miel sur tes lèvres", "la paix dans ton cœur"]],
      cinta: { dulzura: "« Que notre amour soit doux et paisible »", reconciliacion: "« Que nous nous retrouvions avec douceur »", armonia: "« Que l'harmonie règne entre nous »" },
      cita: "Ton rendez-vous : {fecha}, jour de Vénus",
      pasos: ["Allume une bougie rose, noue un ruban rouge", "et répète ton intention"],
    },
  },
  tr: {
    seccion: "Tatlandırma · tatlılık ritüeli",
    titulo: "Fotoğrafınla tatlandırma ritüeli",
    intro: "Tatlandırma, balın halk ritüelidir: bir ilişki için tatlılık, huzur ve uyum dilenir. İkinizin fotoğrafını yükle; Sibila kırmızı kurdelesi, dileği ve yapacağın günle ritüel görselini hazırlasın.",
    descripcionMeta: "Fotoğrafınla sanal tatlandırma ritüeli: Sibila kırmızı kurdele, bal, mumlar ve tatlılık dileğiyle ritüel görselini hazırlar ve hangi gün yapacağını söyler.",
    pasos: ["İkinizin önden, iyi ışıkta çekilmiş bir fotoğrafını seç.", "İsimleri yaz (istersen) ve niyetini seç.", "Görselini, dileğini ve mumunu yakacağın günü al."],
    foto: "İkinizin fotoğrafı",
    fotoAyuda: "JPG, PNG veya WEBP, en fazla 4 MB. Bir çift fotoğrafı ya da yalnızca seninki olabilir.",
    nombre1: "Adın (isteğe bağlı)",
    nombre2: "Diğer ad (isteğe bağlı)",
    nombresAyuda: "Görselin başlığının altına yazılır.",
    intencion: "Ne dilemek istiyorsun?",
    intenciones: { dulzura: "Daha çok tatlılık ve huzur", reconciliacion: "Barışma", armonia: "İkiniz arasında uyum" },
    frase: "Kurdele dileği",
    hacer: "Tatlandırmamı hazırla",
    haciendo: "Sibila ritüelini hazırlıyor…",
    privacidad: "Fotoğrafın gizli kalır: ritüel görselini yalnızca sen görürsün.",
    marco: "Bu, ikinizin iyiliği için sembolik bir niyet ritüelidir: sonuç vaat etmez ve kimsenin iradesini bükmek için değildir.",
    comoTitulo: "Tatlandırma nedir",
    comoTexto: "Latin Amerika halk geleneğinde tatlandırma balı simge olarak kullanır: bal nasıl tatlıysa ilişkinin de öyle olması dilenir. Fotoğraf «tanık»tır (kişileri temsil eder), kırmızı kurdele birleştirir, pembe mum niyete eşlik eder. Cuma, aşk gezegeni Venüs'ün günüdür. Görseli telefonunda kullanabilir ya da yazdırıp kırmızı kurdelenle saklayabilirsin.",
    tuImagen: "Tatlandırman",
    descargar: "Görseli indir",
    imprimir: "İstersen yazdır ve kırmızı kurdelenle birlikte sakla.",
    errores: { foto: "Ritüel için bir fotoğraf yükle.", formato: "Fotoğraf JPG, PNG veya WEBP olmalı.", tamano: "Fotoğraf 4 MB'tan büyük.", subir: "Fotoğraf yüklenemedi. Tekrar dene.", imagen: "Görsel hazırlanamadı. Başka bir fotoğrafla dene." },
    imagen: {
      etiqueta: "TATLANDIRMA",
      titulo: "İki kişilik tatlılık ritüeli",
      y: " ve ",
      frases: [["Bal nasıl tatlıysa", "aşkımız da öyle olsun"], ["Bal gibi tatlı", "bu kurdele gibi sağlam"], ["Dudaklarında bal", "kalbinde huzur"]],
      cinta: { dulzura: "«Aşkımız tatlı ve huzurlu olsun»", reconciliacion: "«Yeniden tatlılıkla buluşalım»", armonia: "«Aramızda uyum hüküm sürsün»" },
      cita: "Günün: {fecha}, Venüs günü",
      pasos: ["Pembe bir mum yak, kırmızı bir kurdele bağla", "ve niyetini tekrarla"],
    },
  },
  ar: {
    seccion: "طقس العسل · طقس الحلاوة",
    titulo: "طقس العسل بصورتكما",
    intro: "طقس العسل من التقاليد الشعبية: يُطلب فيه الحلاوة والهدوء والوئام في العلاقة. ارفع صورة لكما، وتُعدّ سيبيلا صورة الطقس مع الشريط الأحمر والعبارة واليوم المناسب له.",
    descripcionMeta: "طقس العسل بصورتكما: تُعدّ سيبيلا صورة الطقس مع شريط أحمر وعسل وشموع وعبارة الحلاوة، وتحدّد اليوم المناسب له.",
    pasos: ["اختيار صورة لكما من الأمام وبإضاءة جيدة.", "كتابة الاسمين (اختياري) واختيار النية.", "استلام الصورة والعبارة ويوم إشعال الشمعة."],
    foto: "صورة لكما",
    fotoAyuda: "JPG أو PNG أو WEBP، حتى 4 ميغابايت. يمكن أن تكون صورة ثنائية أو صورة شخصية فقط.",
    nombre1: "الاسم الأول (اختياري)",
    nombre2: "الاسم الثاني (اختياري)",
    nombresAyuda: "يُكتبان تحت عنوان الصورة.",
    intencion: "ما النية؟",
    intenciones: { dulzura: "حلاوة وسلام أكثر", reconciliacion: "صلح ولقاء من جديد", armonia: "وئام بين الاثنين" },
    frase: "عبارة الشريط",
    hacer: "إعداد طقس العسل",
    haciendo: "سيبيلا تُعدّ الطقس…",
    privacidad: "الصورة تبقى خاصة: صورة الطقس لا يراها غير صاحب الحساب.",
    marco: "هذا طقس رمزي للنية، لخير الطرفين: لا يَعِد بنتائج، ولا يُقصد به أبدًا ليّ إرادة أحد.",
    comoTitulo: "ما هو طقس العسل",
    comoTexto: "في التقاليد الشعبية في أمريكا اللاتينية يُستعمل العسل رمزًا: فكما أن العسل حلو، يُطلب أن تكون العلاقة حلوة. الصورة «شاهد» يمثّل الشخصين، والشريط الأحمر يوحّد، والشمعة الوردية ترافق النية. الجمعة يوم الزهرة، كوكب المحبة. يمكن استعمال الصورة على الهاتف، أو طباعتها وحفظها مع الشريط الأحمر.",
    tuImagen: "طقس العسل",
    descargar: "تنزيل الصورة",
    imprimir: "يمكن طباعتها وحفظها مع الشريط الأحمر.",
    errores: { foto: "الطقس يحتاج إلى صورة.", formato: "يجب أن تكون الصورة JPG أو PNG أو WEBP.", tamano: "حجم الصورة أكبر من 4 ميغابايت.", subir: "تعذّر رفع الصورة. حاول مرة أخرى.", imagen: "تعذّر إعداد الصورة. جرّب صورة أخرى." },
    imagen: {
      etiqueta: "طقس العسل",
      titulo: "طقس الحلاوة لاثنين",
      y: " و",
      frases: [["كما أن العسل حلو", "فليكن حبّنا كذلك"], ["حلو كالعسل", "متين كهذا الشريط"], ["عسلٌ على الشفاه", "وسلامٌ في القلب"]],
      cinta: { dulzura: "«ليكن حبّنا حلوًا وفي سلام»", reconciliacion: "«لنلتقِ من جديد بلطف»", armonia: "«ليسُد الوئام بيننا»" },
      cita: "الموعد: {fecha}، يوم الزهرة",
      pasos: ["إشعال شمعة وردية وعقد شريط أحمر", "ثم ترديد النية"],
    },
  },
  id: {
    seccion: "Ritual madu · ritual manis",
    titulo: "Ritual madu dengan fotomu",
    intro: "Ritual madu adalah ritual rakyat untuk meminta kemanisan, ketenangan, dan keharmonisan dalam hubungan. Unggah foto kalian berdua dan Sibila menyiapkan gambar ritualnya dengan pita merah, kalimat, dan harimu untuk melakukannya.",
    descripcionMeta: "Ritual madu virtual dengan fotomu: Sibila menyiapkan gambar ritual dengan pita merah, madu, lilin, dan kalimat kemanisan, lalu memberi tahu hari untuk melakukannya.",
    pasos: ["Pilih foto kalian berdua, menghadap kamera, dengan cahaya yang baik.", "Tulis nama (jika mau) dan pilih niatmu.", "Terima gambarmu, kalimatnya, dan hari untuk menyalakan lilin."],
    foto: "Foto kalian berdua",
    fotoAyuda: "JPG, PNG, atau WEBP, maksimal 4 MB. Bisa foto berdua atau fotomu saja.",
    nombre1: "Namamu (opsional)",
    nombre2: "Nama lainnya (opsional)",
    nombresAyuda: "Ditulis di bawah judul gambar.",
    intencion: "Apa yang ingin kamu minta?",
    intenciones: { dulzura: "Lebih manis dan damai", reconciliacion: "Berdamai kembali", armonia: "Keharmonisan berdua" },
    frase: "Kalimat pita",
    hacer: "Siapkan ritual maduku",
    haciendo: "Sibila sedang menyiapkan ritualmu…",
    privacidad: "Fotomu tetap pribadi: hanya kamu yang melihat gambar ritualnya.",
    marco: "Ini ritual niat yang simbolis, untuk kebaikan berdua: tidak menjanjikan hasil dan tidak untuk memaksa kehendak siapa pun.",
    comoTitulo: "Apa itu ritual madu",
    comoTexto: "Dalam tradisi rakyat Amerika Latin, ritual ini memakai madu sebagai simbol: seperti madu yang manis, hubungan pun dimohon agar manis. Foto menjadi «saksi» (yang mewakili orangnya), pita merah menyatukan, dan lilin merah muda menemani niat. Jumat adalah hari Venus, planet cinta. Kamu bisa memakai gambarnya di ponsel atau mencetaknya dan menyimpannya bersama pita merahmu.",
    tuImagen: "Ritual madumu",
    descargar: "Unduh gambar",
    imprimir: "Jika mau, cetak dan simpan bersama pita merahmu.",
    errores: { foto: "Unggah foto untuk ritualnya.", formato: "Foto harus JPG, PNG, atau WEBP.", tamano: "Foto lebih dari 4 MB.", subir: "Foto gagal diunggah. Coba lagi.", imagen: "Gambar gagal disiapkan. Coba foto lain." },
    imagen: {
      etiqueta: "RITUAL MADU",
      titulo: "Ritual manis untuk berdua",
      y: " & ",
      frases: [["Seperti madu yang manis", "begitu pula cinta kita"], ["Manis seperti madu", "kuat seperti pita ini"], ["Madu di bibirmu", "damai di hatimu"]],
      cinta: { dulzura: "“Semoga cinta kita manis dan damai”", reconciliacion: "“Semoga kita bertemu kembali dengan lembut”", armonia: "“Semoga ada keharmonisan di antara kita”" },
      cita: "Harimu: {fecha}, hari Venus",
      pasos: ["Nyalakan lilin merah muda, ikat pita merah", "lalu ulangi niatmu"],
    },
  },
  hi: {
    seccion: "मधु अनुष्ठान · मिठास का अनुष्ठान",
    titulo: "आपकी फ़ोटो के साथ मधु अनुष्ठान",
    intro: "मधु अनुष्ठान शहद का लोक अनुष्ठान है: इसमें रिश्ते के लिए मिठास, शांति और सामंजस्य माँगा जाता है। आप दोनों की फ़ोटो भेजें और सिबिला लाल रिबन, वाक्य और सही दिन के साथ अनुष्ठान की तस्वीर तैयार करेगी।",
    descripcionMeta: "आपकी फ़ोटो के साथ वर्चुअल मधु अनुष्ठान: सिबिला लाल रिबन, शहद, मोमबत्तियों और मिठास के वाक्य के साथ अनुष्ठान की तस्वीर बनाती है और बताती है कि इसे किस दिन करें।",
    pasos: ["आप दोनों की सामने से, अच्छी रोशनी वाली फ़ोटो चुनें।", "नाम लिखें (चाहें तो) और अपना संकल्प चुनें।", "अपनी तस्वीर, वाक्य और मोमबत्ती जलाने का दिन पाएँ।"],
    foto: "आप दोनों की फ़ोटो",
    fotoAyuda: "JPG, PNG या WEBP, अधिकतम 4 MB। जोड़े की फ़ोटो या केवल आपकी।",
    nombre1: "आपका नाम (वैकल्पिक)",
    nombre2: "दूसरा नाम (वैकल्पिक)",
    nombresAyuda: "ये तस्वीर के शीर्षक के नीचे लिखे जाते हैं।",
    intencion: "आप क्या माँगना चाहते हैं?",
    intenciones: { dulzura: "ज़्यादा मिठास और शांति", reconciliacion: "सुलह", armonia: "दोनों के बीच सामंजस्य" },
    frase: "रिबन का वाक्य",
    hacer: "मेरा मधु अनुष्ठान तैयार करें",
    haciendo: "सिबिला आपका अनुष्ठान तैयार कर रही है…",
    privacidad: "आपकी फ़ोटो निजी रहती है: अनुष्ठान की तस्वीर केवल आप देख सकते हैं।",
    marco: "यह दोनों की भलाई के लिए संकल्प का एक प्रतीकात्मक अनुष्ठान है: इसमें किसी परिणाम का वादा नहीं है, और यह किसी की इच्छा को मोड़ने के लिए नहीं है।",
    comoTitulo: "मधु अनुष्ठान क्या है",
    comoTexto: "लैटिन अमेरिका की लोक परंपरा में यह अनुष्ठान शहद को प्रतीक बनाता है: जैसे शहद मीठा है, वैसे ही रिश्ता भी मीठा हो। फ़ोटो «साक्षी» है (जो व्यक्तियों का प्रतिनिधित्व करती है), लाल रिबन जोड़ता है और गुलाबी मोमबत्ती संकल्प के साथ रहती है। शुक्रवार प्रेम के ग्रह शुक्र का दिन है। तस्वीर को फ़ोन पर रख सकते हैं या प्रिंट करके लाल रिबन के साथ सँभाल सकते हैं।",
    tuImagen: "आपका मधु अनुष्ठान",
    descargar: "तस्वीर डाउनलोड करें",
    imprimir: "चाहें तो इसे प्रिंट करके लाल रिबन के साथ रखें।",
    errores: { foto: "अनुष्ठान के लिए एक फ़ोटो भेजें।", formato: "फ़ोटो JPG, PNG या WEBP होनी चाहिए।", tamano: "फ़ोटो 4 MB से बड़ी है।", subir: "फ़ोटो अपलोड नहीं हो सकी। फिर से कोशिश करें।", imagen: "तस्वीर तैयार नहीं हो सकी। कोई दूसरी फ़ोटो आज़माएँ।" },
    imagen: {
      etiqueta: "मधु अनुष्ठान",
      titulo: "दो लोगों के लिए मिठास का अनुष्ठान",
      y: " और ",
      frases: [["जैसे शहद मीठा है", "वैसा ही हो हमारा प्रेम"], ["शहद-सा मीठा", "इस रिबन-सा मज़बूत"], ["होंठों पर शहद", "दिल में शांति"]],
      cinta: { dulzura: "«हमारा प्रेम मीठा और शांत रहे»", reconciliacion: "«हम फिर से प्यार से मिलें»", armonia: "«हमारे बीच सामंजस्य बना रहे»" },
      cita: "आपका दिन: {fecha}, शुक्र का दिन",
      pasos: ["गुलाबी मोमबत्ती जलाएँ, लाल रिबन बाँधें", "और अपना संकल्प दोहराएँ"],
    },
  },
};
