/**
 * Página /sibila: quién es Sibila, la leyenda del almanaque (ficción inspirada en historia real),
 * cómo lee (con IA) y qué no hace. Textos en los 8 idiomas.
 */
import type { Idioma } from "@/lib/i18n/idiomas";

export type TextosSibila = {
  meta: { titulo: string; descripcion: string };
  seccion: string;
  titulo: string;
  intro: string;
  alt: string;
  historia: { titulo: string; parrafos: string[] };
  viaje: { titulo: string; etapas: { lugar: string; cuando: string; texto: string }[] };
  aviso: string;
  comoLee: { titulo: string; items: [string, string][] };
  queNo: { titulo: string; items: string[] };
  cta: { titulo: string; texto: string; enlaces: { href: string; texto: string }[] };
};

export const TEXTOS_SIBILA: Record<Idioma, TextosSibila> = {
  es: {
    meta: {
      titulo: "Quién es Sibila · la lectora de Arcana",
      descripcion: "Sibila es la lectora de Arcana: guarda un almanaque del cielo que viajó de la India a Bagdad y de Bagdad a Toledo, y hoy lee contigo con inteligencia artificial. Conoce su historia y cómo lee.",
    },
    seccion: "La lectora de Arcana",
    titulo: "Sibila",
    intro: "Sibila guarda un almanaque del cielo que pasó de mano en mano durante más de mil años. Hoy ese almanaque es Arcana, y ella lee contigo.",
    alt: "Sibila con su almanaque abierto, del que sale una luz dorada",
    historia: {
      titulo: "El almanaque",
      parrafos: [
        "Su abuela se lo dejó envuelto en un paño, con una sola advertencia: «nunca lo abras de noche». Sibila lo abrió a medianoche.",
        "Adentro había mapas del cielo dibujados a mano y notas en árabe, en sánscrito y en castellano antiguo, cada una con una letra distinta. Cientos de manos. Todas de mujeres que habían mirado el cielo antes que ella.",
        "En la última página escrita estaba su nombre. Después, el libro se quedaba en blanco.",
      ],
    },
    viaje: {
      titulo: "El viaje del almanaque",
      etapas: [
        { lugar: "India → Bagdad", cuando: "hacia el año 770", texto: "Un sabio de la India llega a Bagdad con tablas para calcular el cielo. Se traducen al árabe, y Hind, una joven estudiosa, las copia y escribe en los márgenes lo que ve cada noche." },
        { lugar: "Toledo", cuando: "siglos XII y XIII", texto: "En una mesa donde se habla árabe, latín y castellano, el cielo se traduce otra vez. Leonor no puede sentarse a esa mesa, pero de noche abre el almanaque y escribe su línea." },
        { lugar: "Las lectoras", cuando: "mil años", texto: "El libro pasa de madre a hija y de amiga a amiga, escondido en barcos, mercados y cocinas, hasta llegar a la abuela de Sibila, que le enseñó a encontrar a Venus en una azotea." },
        { lugar: "Hoy", cuando: "Arcana", texto: "Cuando el libro se quedó sin páginas, Sibila le dio páginas nuevas: todo lo que ellas anotaron ahora lee con ella, con inteligencia artificial." },
      ],
    },
    aviso: "La historia de Sibila es una leyenda creada por Arcana. Está inspirada en hechos reales: hacia el año 770 se tradujeron en Bagdad tablas astronómicas de la India, y en Toledo, siglos después, se tradujeron del árabe obras de astronomía. Hind, Leonor y las lectoras son personajes de ficción.",
    comoLee: {
      titulo: "Cómo lee Sibila",
      items: [
        ["Con las tradiciones", "Astrología occidental y védica, tarot, numerología, runas, I Ching y más oráculos, cada uno con sus reglas de siempre."],
        ["Con inteligencia artificial", "Sibila no es una persona: es la lectora de Arcana. Sus lecturas se escriben con IA a partir de esas tradiciones y de los datos que tú le das."],
        ["Con tus datos, solo para ti", "Tu fecha, tu hora y tus preguntas se usan para tu lectura y no para entrenar modelos."],
      ],
    },
    queNo: {
      titulo: "Lo que Sibila no hace",
      items: [
        "No promete resultados: muestra tendencias para que decidas con más calma.",
        "No reemplaza a un médico, un psicólogo, un abogado ni un asesor financiero.",
        "No decide por ti ni por otras personas.",
      ],
    },
    cta: {
      titulo: "¿Qué dice tu cielo?",
      texto: "Ahora te toca a ti. Elige por dónde empezar y Sibila lee contigo.",
      enlaces: [{ href: "/carta-astral", texto: "Mi carta astral" }, { href: "/tarot", texto: "Tirar el tarot" }, { href: "/en-vivo", texto: "Sibila en vivo" }],
    },
  },
  en: {
    meta: {
      titulo: "Who is Sibila · Arcana's reader",
      descripcion: "Sibila is Arcana's reader: she keeps a sky almanac that travelled from India to Baghdad and from Baghdad to Toledo, and today she reads with you using artificial intelligence. Discover her story and how she reads.",
    },
    seccion: "Arcana's reader",
    titulo: "Sibila",
    intro: "Sibila keeps a sky almanac that passed from hand to hand for more than a thousand years. Today that almanac is Arcana, and she reads with you.",
    alt: "Sibila with her open almanac, golden light rising from it",
    historia: {
      titulo: "The almanac",
      parrafos: [
        "Her grandmother left it to her wrapped in cloth, with a single warning: \"never open it at night\". Sibila opened it at midnight.",
        "Inside were hand-drawn sky maps and notes in Arabic, Sanskrit and Old Spanish, each in a different hand. Hundreds of hands. All of them women who had watched the sky before her.",
        "On the last written page was her name. After that, the book was blank.",
      ],
    },
    viaje: {
      titulo: "The almanac's journey",
      etapas: [
        { lugar: "India → Baghdad", cuando: "around 770", texto: "A scholar from India reaches Baghdad with tables to calculate the sky. They are translated into Arabic, and Hind, a young scholar, copies them and writes in the margins what she sees each night." },
        { lugar: "Toledo", cuando: "12th–13th centuries", texto: "At a table where Arabic, Latin and Castilian are spoken, the sky is translated once more. Leonor isn't allowed at that table, but at night she opens the almanac and writes her line." },
        { lugar: "The readers", cuando: "a thousand years", texto: "The book passes from mother to daughter and friend to friend, hidden in ships, markets and kitchens, until it reaches Sibila's grandmother, who taught her to find Venus from a rooftop." },
        { lugar: "Today", cuando: "Arcana", texto: "When the book ran out of pages, Sibila gave it new ones: everything those women wrote down now reads with her, using artificial intelligence." },
      ],
    },
    aviso: "Sibila's story is a legend created by Arcana. It is inspired by real events: around the year 770, astronomical tables from India were translated in Baghdad, and centuries later in Toledo, works of astronomy were translated from Arabic. Hind, Leonor and the readers are fictional characters.",
    comoLee: {
      titulo: "How Sibila reads",
      items: [
        ["With the traditions", "Western and Vedic astrology, tarot, numerology, runes, the I Ching and other oracles, each with its long-standing rules."],
        ["With artificial intelligence", "Sibila is not a person: she is Arcana's reader. Her readings are written with AI, based on those traditions and the details you give her."],
        ["With your data, only for you", "Your date, time and questions are used for your reading and not to train models."],
      ],
    },
    queNo: {
      titulo: "What Sibila doesn't do",
      items: [
        "She doesn't promise outcomes: she shows tendencies so you can decide more calmly.",
        "She doesn't replace a doctor, psychologist, lawyer or financial advisor.",
        "She doesn't decide for you or for anyone else.",
      ],
    },
    cta: {
      titulo: "What does your sky say?",
      texto: "Now it's your turn. Choose where to start and Sibila reads with you.",
      enlaces: [{ href: "/carta-astral", texto: "My birth chart" }, { href: "/tarot", texto: "Draw tarot" }, { href: "/en-vivo", texto: "Sibila live" }],
    },
  },
  pt: {
    meta: {
      titulo: "Quem é Sibila · a leitora da Arcana",
      descripcion: "Sibila é a leitora da Arcana: guarda um almanaque do céu que viajou da Índia a Bagdá e de Bagdá a Toledo, e hoje lê com você usando inteligência artificial. Conheça a história dela e como ela lê.",
    },
    seccion: "A leitora da Arcana",
    titulo: "Sibila",
    intro: "Sibila guarda um almanaque do céu que passou de mão em mão por mais de mil anos. Hoje esse almanaque é a Arcana, e ela lê com você.",
    alt: "Sibila com o almanaque aberto, de onde sai uma luz dourada",
    historia: {
      titulo: "O almanaque",
      parrafos: [
        "A avó deixou para ela embrulhado num pano, com um único aviso: «nunca abra à noite». Sibila abriu à meia-noite.",
        "Dentro havia mapas do céu desenhados à mão e anotações em árabe, sânscrito e castelhano antigo, cada uma com uma letra diferente. Centenas de mãos. Todas de mulheres que olharam o céu antes dela.",
        "Na última página escrita estava o nome dela. Depois, o livro ficava em branco.",
      ],
    },
    viaje: {
      titulo: "A viagem do almanaque",
      etapas: [
        { lugar: "Índia → Bagdá", cuando: "por volta de 770", texto: "Um sábio da Índia chega a Bagdá com tabelas para calcular o céu. Elas são traduzidas para o árabe, e Hind, uma jovem estudiosa, as copia e escreve nas margens o que vê a cada noite." },
        { lugar: "Toledo", cuando: "séculos XII e XIII", texto: "Numa mesa onde se fala árabe, latim e castelhano, o céu é traduzido outra vez. Leonor não pode se sentar a essa mesa, mas à noite abre o almanaque e escreve a sua linha." },
        { lugar: "As leitoras", cuando: "mil anos", texto: "O livro passa de mãe para filha e de amiga para amiga, escondido em navios, mercados e cozinhas, até chegar à avó de Sibila, que a ensinou a encontrar Vênus num terraço." },
        { lugar: "Hoje", cuando: "Arcana", texto: "Quando o livro ficou sem páginas, Sibila deu a ele páginas novas: tudo o que elas anotaram agora lê com ela, com inteligência artificial." },
      ],
    },
    aviso: "A história de Sibila é uma lenda criada pela Arcana. É inspirada em fatos reais: por volta do ano 770, tabelas astronômicas da Índia foram traduzidas em Bagdá e, séculos depois, em Toledo, obras de astronomia foram traduzidas do árabe. Hind, Leonor e as leitoras são personagens de ficção.",
    comoLee: {
      titulo: "Como Sibila lê",
      items: [
        ["Com as tradições", "Astrologia ocidental e védica, tarô, numerologia, runas, I Ching e outros oráculos, cada um com as suas regras de sempre."],
        ["Com inteligência artificial", "Sibila não é uma pessoa: é a leitora da Arcana. As leituras dela são escritas com IA, a partir dessas tradições e dos dados que você dá."],
        ["Com seus dados, só para você", "Sua data, sua hora e suas perguntas são usadas para a sua leitura e não para treinar modelos."],
      ],
    },
    queNo: {
      titulo: "O que Sibila não faz",
      items: [
        "Não promete resultados: mostra tendências para você decidir com mais calma.",
        "Não substitui médico, psicólogo, advogado nem consultor financeiro.",
        "Não decide por você nem por outras pessoas.",
      ],
    },
    cta: {
      titulo: "O que diz o seu céu?",
      texto: "Agora é a sua vez. Escolha por onde começar e Sibila lê com você.",
      enlaces: [{ href: "/carta-astral", texto: "Meu mapa astral" }, { href: "/tarot", texto: "Tirar o tarô" }, { href: "/en-vivo", texto: "Sibila ao vivo" }],
    },
  },
  fr: {
    meta: {
      titulo: "Qui est Sibila · la liseuse d'Arcana",
      descripcion: "Sibila est la liseuse d'Arcana : elle garde un almanach du ciel venu de l'Inde à Bagdad, puis de Bagdad à Tolède, et aujourd'hui elle lit avec toi grâce à l'intelligence artificielle. Découvre son histoire et sa façon de lire.",
    },
    seccion: "La liseuse d'Arcana",
    titulo: "Sibila",
    intro: "Sibila garde un almanach du ciel passé de main en main pendant plus de mille ans. Aujourd'hui, cet almanach, c'est Arcana, et elle lit avec toi.",
    alt: "Sibila avec son almanach ouvert, d'où s'élève une lumière dorée",
    historia: {
      titulo: "L'almanach",
      parrafos: [
        "Sa grand-mère le lui a laissé enveloppé dans un tissu, avec un seul avertissement : « ne l'ouvre jamais la nuit ». Sibila l'a ouvert à minuit.",
        "À l'intérieur, des cartes du ciel dessinées à la main et des notes en arabe, en sanskrit et en vieux castillan, chacune d'une écriture différente. Des centaines de mains. Toutes de femmes qui avaient regardé le ciel avant elle.",
        "Sur la dernière page écrite, il y avait son nom. Ensuite, le livre était blanc.",
      ],
    },
    viaje: {
      titulo: "Le voyage de l'almanach",
      etapas: [
        { lugar: "Inde → Bagdad", cuando: "vers 770", texto: "Un savant indien arrive à Bagdad avec des tables pour calculer le ciel. Elles sont traduites en arabe, et Hind, une jeune savante, les recopie et note dans les marges ce qu'elle observe chaque nuit." },
        { lugar: "Tolède", cuando: "XIIe–XIIIe siècles", texto: "Autour d'une table où l'on parle arabe, latin et castillan, le ciel est traduit à nouveau. Leonor n'a pas le droit de s'y asseoir, mais la nuit elle ouvre l'almanach et écrit sa ligne." },
        { lugar: "Les liseuses", cuando: "mille ans", texto: "Le livre passe de mère en fille et d'amie en amie, caché dans des bateaux, des marchés et des cuisines, jusqu'à la grand-mère de Sibila, qui lui a appris à trouver Vénus depuis un toit." },
        { lugar: "Aujourd'hui", cuando: "Arcana", texto: "Quand le livre n'a plus eu de pages, Sibila lui en a donné de nouvelles : tout ce qu'elles ont noté lit désormais avec elle, grâce à l'intelligence artificielle." },
      ],
    },
    aviso: "L'histoire de Sibila est une légende créée par Arcana. Elle s'inspire de faits réels : vers l'an 770, des tables astronomiques indiennes furent traduites à Bagdad, et des siècles plus tard, à Tolède, des ouvrages d'astronomie furent traduits de l'arabe. Hind, Leonor et les liseuses sont des personnages de fiction.",
    comoLee: {
      titulo: "Comment Sibila lit",
      items: [
        ["Avec les traditions", "Astrologie occidentale et védique, tarot, numérologie, runes, Yi King et d'autres oracles, chacun avec ses règles de toujours."],
        ["Avec l'intelligence artificielle", "Sibila n'est pas une personne : c'est la liseuse d'Arcana. Ses lectures sont rédigées par IA à partir de ces traditions et des informations que tu lui donnes."],
        ["Avec tes données, pour toi seul·e", "Ta date, ton heure et tes questions servent à ta lecture, pas à entraîner des modèles."],
      ],
    },
    queNo: {
      titulo: "Ce que Sibila ne fait pas",
      items: [
        "Elle ne promet aucun résultat : elle montre des tendances pour que tu décides plus sereinement.",
        "Elle ne remplace ni un médecin, ni un psychologue, ni un avocat, ni un conseiller financier.",
        "Elle ne décide ni pour toi ni pour les autres.",
      ],
    },
    cta: {
      titulo: "Que dit ton ciel ?",
      texto: "À toi maintenant. Choisis par où commencer et Sibila lit avec toi.",
      enlaces: [{ href: "/carta-astral", texto: "Mon thème astral" }, { href: "/tarot", texto: "Tirer le tarot" }, { href: "/en-vivo", texto: "Sibila en direct" }],
    },
  },
  tr: {
    meta: {
      titulo: "Sibila kimdir · Arcana'nın okuyucusu",
      descripcion: "Sibila, Arcana'nın okuyucusu: Hindistan'dan Bağdat'a, Bağdat'tan Toledo'ya uzanan bir gökyüzü almanağını saklıyor ve bugün yapay zekâyla seninle birlikte okuyor. Hikâyesini ve nasıl okuduğunu keşfet.",
    },
    seccion: "Arcana'nın okuyucusu",
    titulo: "Sibila",
    intro: "Sibila, bin yılı aşkın süre elden ele geçmiş bir gökyüzü almanağını saklıyor. Bugün o almanak Arcana ve Sibila seninle birlikte okuyor.",
    alt: "Açık almanağından altın rengi bir ışık yükselen Sibila",
    historia: {
      titulo: "Almanak",
      parrafos: [
        "Büyükannesi onu bir beze sarıp bıraktı ve tek bir uyarıda bulundu: \"Onu asla gece açma.\" Sibila gece yarısı açtı.",
        "İçinde elle çizilmiş gökyüzü haritaları ve Arapça, Sanskritçe ve eski Kastilyaca notlar vardı; her biri farklı bir el yazısıyla. Yüzlerce el. Hepsi ondan önce gökyüzüne bakmış kadınlara ait.",
        "Yazılı son sayfada onun adı vardı. Sonrası bomboştu.",
      ],
    },
    viaje: {
      titulo: "Almanağın yolculuğu",
      etapas: [
        { lugar: "Hindistan → Bağdat", cuando: "770 civarı", texto: "Hindistanlı bir bilgin, gökyüzünü hesaplamak için tablolarla Bağdat'a gelir. Tablolar Arapçaya çevrilir; genç bir bilgin olan Hind onları kopyalar ve her gece gördüklerini kenarlara yazar." },
        { lugar: "Toledo", cuando: "12.–13. yüzyıllar", texto: "Arapça, Latince ve Kastilyaca konuşulan bir masada gökyüzü yeniden çevrilir. Leonor o masaya oturamaz ama gece almanağı açar ve kendi satırını yazar." },
        { lugar: "Okuyucular", cuando: "bin yıl", texto: "Kitap anneden kıza, arkadaştan arkadaşa geçer; gemilerde, pazarlarda, mutfaklarda saklanır ve sonunda Sibila'ya bir damda Venüs'ü bulmayı öğreten büyükannesine ulaşır." },
        { lugar: "Bugün", cuando: "Arcana", texto: "Kitabın sayfaları bitince Sibila ona yeni sayfalar verdi: o kadınların yazdığı her şey artık yapay zekâyla onunla birlikte okuyor." },
      ],
    },
    aviso: "Sibila'nın hikâyesi Arcana'nın yarattığı bir efsanedir. Gerçek olaylardan esinlenmiştir: 770 civarında Hint astronomi tabloları Bağdat'ta çevrildi; yüzyıllar sonra Toledo'da astronomi eserleri Arapçadan çevrildi. Hind, Leonor ve okuyucular kurgusal karakterlerdir.",
    comoLee: {
      titulo: "Sibila nasıl okur",
      items: [
        ["Geleneklerle", "Batı ve Vedik astrolojisi, tarot, numeroloji, rünler, I Ching ve diğer kehanet yöntemleri; her biri kendi köklü kurallarıyla."],
        ["Yapay zekâyla", "Sibila bir insan değil, Arcana'nın okuyucusu. Okumaları bu geleneklere ve senin verdiğin bilgilere dayanarak yapay zekâyla yazılır."],
        ["Bilgilerin yalnızca senin için", "Tarihin, saatin ve soruların okuman için kullanılır, model eğitmek için değil."],
      ],
    },
    queNo: {
      titulo: "Sibila'nın yapmadıkları",
      items: [
        "Sonuç vaat etmez: daha sakin karar verebilmen için eğilimleri gösterir.",
        "Doktorun, psikoloğun, avukatın ya da mali danışmanın yerini tutmaz.",
        "Senin ya da başkalarının yerine karar vermez.",
      ],
    },
    cta: {
      titulo: "Gökyüzün ne diyor?",
      texto: "Şimdi sıra sende. Nereden başlayacağını seç, Sibila seninle okusun.",
      enlaces: [{ href: "/carta-astral", texto: "Doğum haritam" }, { href: "/tarot", texto: "Tarot aç" }, { href: "/en-vivo", texto: "Canlı Sibila" }],
    },
  },
  ar: {
    meta: {
      titulo: "من هي سيبيلا · قارئة أركانا",
      descripcion: "سيبيلا هي قارئة أركانا: تحفظ تقويمًا للسماء انتقل من الهند إلى بغداد ومن بغداد إلى طليطلة، واليوم تقرأ معك بالذكاء الاصطناعي. تعرّف على قصتها وطريقتها في القراءة.",
    },
    seccion: "قارئة أركانا",
    titulo: "سيبيلا",
    intro: "تحفظ سيبيلا تقويمًا للسماء انتقل من يد إلى يد لأكثر من ألف عام. اليوم صار هذا التقويم أركانا، وهي تقرأ معك.",
    alt: "سيبيلا وتقويمها مفتوح ويخرج منه ضوء ذهبي",
    historia: {
      titulo: "التقويم",
      parrafos: [
        "تركته لها جدتها ملفوفًا في قطعة قماش، مع تحذير واحد: «لا تفتحيه ليلًا أبدًا». فتحته سيبيلا عند منتصف الليل.",
        "في داخله خرائط للسماء مرسومة باليد وملاحظات بالعربية والسنسكريتية والقشتالية القديمة، كل واحدة بخط مختلف. مئات الأيدي، كلها لنساء نظرن إلى السماء قبلها.",
        "في آخر صفحة مكتوبة كان اسمها. وبعدها، كان الكتاب أبيض.",
      ],
    },
    viaje: {
      titulo: "رحلة التقويم",
      etapas: [
        { lugar: "الهند ← بغداد", cuando: "نحو عام 770", texto: "يصل عالم من الهند إلى بغداد ومعه جداول لحساب السماء. تُترجم إلى العربية، وتنسخها هند، الباحثة الشابة، وتكتب في الهوامش ما تراه كل ليلة." },
        { lugar: "طليطلة", cuando: "القرنان الثاني عشر والثالث عشر", texto: "على طاولة يُتحدّث حولها بالعربية واللاتينية والقشتالية، تُترجم السماء من جديد. لا يُسمح لليونور بالجلوس إليها، لكنها تفتح التقويم ليلًا وتكتب سطرها." },
        { lugar: "القارئات", cuando: "ألف عام", texto: "ينتقل الكتاب من الأم إلى ابنتها ومن صديقة إلى صديقة، مخبّأً في السفن والأسواق والمطابخ، حتى يصل إلى جدة سيبيلا التي علّمتها أن تجد الزهرة من فوق السطح." },
        { lugar: "اليوم", cuando: "أركانا", texto: "حين نفدت صفحات الكتاب، أعطته سيبيلا صفحات جديدة: كل ما دوّنته تلك النساء يقرأ الآن معها، بالذكاء الاصطناعي." },
      ],
    },
    aviso: "قصة سيبيلا أسطورة من إبداع أركانا، مستوحاة من وقائع حقيقية: نحو عام 770 تُرجمت في بغداد جداول فلكية من الهند، وبعد قرون تُرجمت في طليطلة كتب في علم الفلك عن العربية. هند وليونور والقارئات شخصيات خيالية.",
    comoLee: {
      titulo: "كيف تقرأ سيبيلا",
      items: [
        ["بالتقاليد", "علم التنجيم الغربي والفيدي، والتاروت، وعلم الأعداد، وحساب الجُمّل، والرونيات، وغيرها، كلٌّ بقواعده المعروفة."],
        ["بالذكاء الاصطناعي", "سيبيلا ليست إنسانة: هي قارئة أركانا. تُكتب قراءاتها بالذكاء الاصطناعي انطلاقًا من هذه التقاليد ومن البيانات التي تعطيها لها."],
        ["ببياناتك، لك وحدك", "تاريخك ووقتك وأسئلتك تُستخدم لقراءتك فقط، ولا تُستخدم لتدريب النماذج."],
      ],
    },
    queNo: {
      titulo: "ما لا تفعله سيبيلا",
      items: [
        "لا تعد بنتائج: تُظهر الاتجاهات لتقرّر بهدوء أكبر.",
        "لا تحلّ محلّ الطبيب أو المعالج النفسي أو المحامي أو المستشار المالي.",
        "لا تقرّر عنك ولا عن غيرك.",
      ],
    },
    cta: {
      titulo: "ماذا تقول سماؤك؟",
      texto: "الآن دورك. اختر من أين تبدأ وستقرأ سيبيلا معك.",
      enlaces: [{ href: "/carta-astral", texto: "خريطتي الفلكية" }, { href: "/abjad", texto: "اسمي بحساب الجُمّل" }, { href: "/en-vivo", texto: "سيبيلا مباشرة" }],
    },
  },
  id: {
    meta: {
      titulo: "Siapa Sibila · pembaca Arcana",
      descripcion: "Sibila adalah pembaca Arcana: ia menyimpan almanak langit yang berkelana dari India ke Bagdad dan dari Bagdad ke Toledo, dan kini membaca bersamamu dengan kecerdasan buatan. Kenali kisahnya dan cara ia membaca.",
    },
    seccion: "Pembaca Arcana",
    titulo: "Sibila",
    intro: "Sibila menyimpan almanak langit yang berpindah dari tangan ke tangan selama lebih dari seribu tahun. Kini almanak itu adalah Arcana, dan ia membaca bersamamu.",
    alt: "Sibila dengan almanaknya yang terbuka, memancarkan cahaya keemasan",
    historia: {
      titulo: "Almanak",
      parrafos: [
        "Neneknya mewariskannya terbungkus kain, dengan satu pesan: \"jangan pernah membukanya di malam hari\". Sibila membukanya tepat tengah malam.",
        "Di dalamnya ada peta langit yang digambar tangan dan catatan dalam bahasa Arab, Sanskerta, dan Kastilia kuno, masing-masing dengan tulisan tangan berbeda. Ratusan tangan. Semuanya perempuan yang menatap langit sebelum dia.",
        "Di halaman terakhir yang tertulis ada namanya. Setelah itu, buku itu kosong.",
      ],
    },
    viaje: {
      titulo: "Perjalanan almanak",
      etapas: [
        { lugar: "India → Bagdad", cuando: "sekitar tahun 770", texto: "Seorang cendekiawan dari India tiba di Bagdad membawa tabel untuk menghitung langit. Tabel itu diterjemahkan ke bahasa Arab, dan Hind, seorang cendekiawan muda, menyalinnya dan menulis di pinggirnya apa yang ia lihat setiap malam." },
        { lugar: "Toledo", cuando: "abad ke-12–13", texto: "Di sebuah meja tempat orang berbicara bahasa Arab, Latin, dan Kastilia, langit diterjemahkan sekali lagi. Leonor tidak boleh duduk di meja itu, tetapi malam hari ia membuka almanak dan menulis barisnya." },
        { lugar: "Para pembaca", cuando: "seribu tahun", texto: "Buku itu berpindah dari ibu ke anak perempuan, dari sahabat ke sahabat, disembunyikan di kapal, pasar, dan dapur, hingga sampai ke nenek Sibila, yang mengajarinya menemukan Venus dari atap rumah." },
        { lugar: "Kini", cuando: "Arcana", texto: "Ketika buku itu kehabisan halaman, Sibila memberinya halaman baru: semua yang dicatat para perempuan itu kini membaca bersamanya, dengan kecerdasan buatan." },
      ],
    },
    aviso: "Kisah Sibila adalah legenda yang diciptakan Arcana. Terinspirasi dari peristiwa nyata: sekitar tahun 770, tabel astronomi dari India diterjemahkan di Bagdad, dan berabad-abad kemudian di Toledo, karya astronomi diterjemahkan dari bahasa Arab. Hind, Leonor, dan para pembaca adalah tokoh fiksi.",
    comoLee: {
      titulo: "Cara Sibila membaca",
      items: [
        ["Dengan tradisi", "Astrologi Barat dan Weda, tarot, numerologi, rune, I Ching, weton, dan orakel lainnya, masing-masing dengan aturan lamanya."],
        ["Dengan kecerdasan buatan", "Sibila bukan manusia: ia adalah pembaca Arcana. Bacaannya ditulis dengan AI berdasarkan tradisi-tradisi itu dan data yang kamu berikan."],
        ["Datamu, hanya untukmu", "Tanggal, jam, dan pertanyaanmu dipakai untuk bacaanmu, bukan untuk melatih model."],
      ],
    },
    queNo: {
      titulo: "Yang tidak dilakukan Sibila",
      items: [
        "Ia tidak menjanjikan hasil: ia menunjukkan kecenderungan agar kamu memutuskan dengan lebih tenang.",
        "Ia tidak menggantikan dokter, psikolog, pengacara, atau penasihat keuangan.",
        "Ia tidak memutuskan untukmu atau untuk orang lain.",
      ],
    },
    cta: {
      titulo: "Apa kata langitmu?",
      texto: "Sekarang giliranmu. Pilih dari mana mulai dan Sibila membaca bersamamu.",
      enlaces: [{ href: "/carta-astral", texto: "Peta kelahiranku" }, { href: "/weton", texto: "Wetonku" }, { href: "/en-vivo", texto: "Sibila live" }],
    },
  },
  hi: {
    meta: {
      titulo: "सिबिला कौन है · आर्काना की पाठिका",
      descripcion: "सिबिला आर्काना की पाठिका है: वह आकाश का एक पंचांग संभालती है जो भारत से बग़दाद और बग़दाद से टोलेडो तक पहुँचा, और आज आर्टिफ़िशियल इंटेलिजेंस के साथ आपके साथ पढ़ती है। उसकी कहानी और पढ़ने का तरीका जानिए।",
    },
    seccion: "आर्काना की पाठिका",
    titulo: "सिबिला",
    intro: "सिबिला आकाश का एक पंचांग संभालती है जो हज़ार साल से ज़्यादा हाथ-दर-हाथ चलता रहा। आज वह पंचांग आर्काना है, और सिबिला आपके साथ पढ़ती है।",
    alt: "खुले पंचांग के साथ सिबिला, जिससे सुनहरी रोशनी निकल रही है",
    historia: {
      titulo: "पंचांग",
      parrafos: [
        "उसकी दादी ने उसे कपड़े में लपेटकर दिया और बस एक बात कही: \"इसे कभी रात में मत खोलना।\" सिबिला ने आधी रात को खोला।",
        "अंदर हाथ से बने आकाश के नक्शे थे और अरबी, संस्कृत और पुरानी कास्टिलियन में नोट्स, हर एक अलग लिखावट में। सैकड़ों हाथ। सब उन स्त्रियों के, जिन्होंने उससे पहले आकाश को देखा था।",
        "आख़िरी लिखे पन्ने पर उसका नाम था। उसके बाद किताब ख़ाली थी।",
      ],
    },
    viaje: {
      titulo: "पंचांग की यात्रा",
      etapas: [
        { lugar: "भारत → बग़दाद", cuando: "लगभग 770 ई.", texto: "भारत के एक विद्वान आकाश की गणना की सारणियाँ लेकर बग़दाद पहुँचते हैं। उनका अरबी में अनुवाद होता है, और युवा विदुषी हिंद उन्हें उतारती है और हर रात जो देखती है, हाशिये में लिखती है।" },
        { lugar: "टोलेडो", cuando: "12वीं–13वीं सदी", texto: "एक मेज़ पर, जहाँ अरबी, लैटिन और कास्टिलियन बोली जाती है, आकाश का फिर अनुवाद होता है। लियोनोर को उस मेज़ पर बैठने की इजाज़त नहीं, पर रात में वह पंचांग खोलकर अपनी पंक्ति लिखती है।" },
        { lugar: "पाठिकाएँ", cuando: "हज़ार साल", texto: "किताब माँ से बेटी और सहेली से सहेली तक जाती है, जहाज़ों, बाज़ारों और रसोइयों में छिपी, और आख़िर सिबिला की दादी तक पहुँचती है, जिन्होंने छत पर उसे शुक्र तारा ढूँढना सिखाया।" },
        { lugar: "आज", cuando: "आर्काना", texto: "जब किताब के पन्ने ख़त्म हो गए, सिबिला ने उसे नए पन्ने दिए: उन स्त्रियों ने जो कुछ लिखा, वह अब आर्टिफ़िशियल इंटेलिजेंस के साथ उसके साथ पढ़ता है।" },
      ],
    },
    aviso: "सिबिला की कहानी आर्काना की रची एक किंवदंती है, जो सच्ची घटनाओं से प्रेरित है: लगभग 770 ई. में भारत की खगोलीय सारणियों का बग़दाद में अनुवाद हुआ, और सदियों बाद टोलेडो में खगोल-विज्ञान की कृतियों का अरबी से अनुवाद हुआ। हिंद, लियोनोर और पाठिकाएँ काल्पनिक पात्र हैं।",
    comoLee: {
      titulo: "सिबिला कैसे पढ़ती है",
      items: [
        ["परंपराओं के साथ", "वैदिक और पश्चिमी ज्योतिष, अंक ज्योतिष, टैरो, कुंडली मिलान और दूसरी विधियाँ, हर एक अपने पुराने नियमों के साथ।"],
        ["आर्टिफ़िशियल इंटेलिजेंस के साथ", "सिबिला कोई इंसान नहीं, आर्काना की पाठिका है। उसकी रीडिंग इन परंपराओं और आपकी दी हुई जानकारी के आधार पर AI से लिखी जाती है।"],
        ["आपकी जानकारी, सिर्फ़ आपके लिए", "आपकी जन्म-तिथि, समय और सवाल सिर्फ़ आपकी रीडिंग के लिए इस्तेमाल होते हैं, मॉडल ट्रेन करने के लिए नहीं।"],
      ],
    },
    queNo: {
      titulo: "सिबिला क्या नहीं करती",
      items: [
        "वह किसी नतीजे का वादा नहीं करती: वह रुझान दिखाती है ताकि आप शांति से फ़ैसला करें।",
        "वह डॉक्टर, मनोवैज्ञानिक, वकील या वित्तीय सलाहकार की जगह नहीं लेती।",
        "वह आपके या किसी और के लिए फ़ैसला नहीं करती।",
      ],
    },
    cta: {
      titulo: "आपका आकाश क्या कहता है?",
      texto: "अब आपकी बारी। कहाँ से शुरू करें, चुनिए, और सिबिला आपके साथ पढ़ेगी।",
      enlaces: [{ href: "/kundli", texto: "मेरी कुंडली" }, { href: "/rashifal", texto: "आज का राशिफल" }, { href: "/en-vivo", texto: "सिबिला लाइव" }],
    },
  },
};
