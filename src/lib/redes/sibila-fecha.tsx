import "server-only";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { png } from "./reel";
import { BLANCO, LILA, ORO, bloque, cabecera, componer, degradado, insumos, panel, rutaIdioma } from "./sibila-diario";

/**
 * Videos en árabe que piden la fecha de nacimiento, para los días en que «Elige una carta» y «Tu signo hoy» están en
 * pausa en árabe (serie «Tu amor en 2027», 28 dic a 8 ene). Tres juegos, dos por día en rueda, cada uno atado a una
 * respuesta automática que ya existe y que se activa por el texto del post:
 * - «رقم حياتك» → numero-vida-comentarios.ts (el texto lleva «رقم حياتك»).
 * - «بطاقة التاروت الخاصة بميلادك» → nacimiento-comentarios.ts.
 * - «إيقاعك الحيوي» → biorritmo-comentarios.ts.
 * Ningún texto lleva «2027» (lo tomaría el tarot del año) ni palabras de otros juegos.
 * Mismo estilo que los diarios: escena de Sibila, textos debajo de la cara, música de la marca, sin voz.
 */
export const JUEGOS_FECHA = ["numero", "nacimiento", "biorritmo"] as const;
export type JuegoFecha = (typeof JUEGOS_FECHA)[number];

const ESCENAS: Record<JuegoFecha, string[]> = {
  numero: ["mapa-cielo", "estrellas", "almanaque", "velo-oro"],
  nacimiento: ["cartas-colgadas", "diosa-noche", "velo-oro", "almanaque"],
  biorritmo: ["estrellas", "signos", "mapa-cielo", "diosa-noche"],
};
const CARTAS = [
  "la-estrella", "el-sol", "la-luna", "la-sibila", "el-jardin", "la-rueda-del-cielo", "el-cosmos", "el-alquimista", "la-linterna",
  "el-rio", "la-serena", "el-guardian", "el-viajero", "la-metamorfosis", "el-despertar", "el-encuentro", "la-balanza", "el-maestro",
];

function dia(fecha: string) {
  return Math.floor(Date.parse(`${fecha}T12:00:00Z`) / 86_400_000);
}

/** Los dos juegos de un día (mañana y tarde), en rueda: cada día cambia el par. */
export function juegosDelDia(fecha: string): [JuegoFecha, JuegoFecha] {
  const d = dia(fecha);
  return [JUEGOS_FECHA[(2 * d) % 3], JUEGOS_FECHA[(2 * d + 1) % 3]];
}

/** Dos ganchos por juego, alternados por día, para que no se repita igual. */
const T: Record<JuegoFecha, { etiqueta: string; sub: string; ganchos: [string, string][]; cta1: string; cta2: string }> = {
  numero: {
    etiqueta: "رقم حياتك",
    sub: "علم الأرقام مع سيبيلا",
    ganchos: [["تاريخ ميلادك يخفي رقمًا", "يرافقك طوال حياتك"], ["رقم واحد يشرح طريقك", "وهو مكتوب في يوم ميلادك"]],
    cta1: "اكتب تاريخ ميلادك في التعليقات",
    cta2: "وستحسب لك سيبيلا رقم حياتك الآن",
  },
  nacimiento: {
    etiqueta: "ورقة ميلادك",
    sub: "التاروت مع سيبيلا",
    ganchos: [["ورقة تاروت واحدة اختارتك", "يوم وُلدت… هل تعرف أيّها؟"], ["لكل يوم ميلاد ورقة", "ورقتك تقول من أنت حقًا"]],
    cta1: "اكتب تاريخ ميلادك في التعليقات",
    cta2: "وستكشف لك سيبيلا ورقة ميلادك",
  },
  biorritmo: {
    etiqueta: "إيقاعك الحيوي",
    sub: "ثلاث موجات تحرّكك",
    ganchos: [["طاقتك ومشاعرك وعقلك", "لكلٍّ منها موجة… أين أنت هذا الأسبوع؟"], ["ليست كل الأيام متشابهة", "اعرف يومك الأفضل هذا الأسبوع"]],
    cta1: "اكتب تاريخ ميلادك في التعليقات",
    cta2: "وسترسل لك سيبيلا موجاتك وأفضل يوم في أسبوعك",
  },
};

const FONDO = "rgba(11,7,22,0.8)";
const BOTON = { display: "flex", padding: "14px 46px", borderRadius: 999, background: "linear-gradient(135deg, #f1d99a, #d9b45a)", color: "#0b0716", fontSize: 40, fontWeight: 600 } as const;

async function gancho(juego: JuegoFecha, fecha: string) {
  const [l1, l2] = T[juego].ganchos[dia(fecha) % 2];
  return png(panel([await bloque("ar", l1, { size: 80, color: ORO, display: true }), await bloque("ar", l2, { size: 36, color: BLANCO, extra: { marginTop: 16 } })], 320, 0.45));
}

async function invitacion(juego: JuegoFecha) {
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 980, padding: "28px 40px", borderRadius: 36, background: "rgba(11,7,22,0.84)", border: "2px solid rgba(241,217,154,0.6)" }}>
        <div style={{ display: "flex" }}>{await bloque("ar", T[juego].cta1, { size: 56, color: ORO, display: true })}</div>
        <div style={{ display: "flex", marginTop: 10 }}>{await bloque("ar", T[juego].cta2, { size: 32, color: BLANCO })}</div>
        <div style={{ display: "flex", marginTop: 8 }}>{await bloque("ar", "مثل: 14/03/1995", { size: 28, color: LILA })}</div>
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 18, flexDirection: "row-reverse" }}>
          {await bloque("ar", "قراءتك الكاملة على", { size: 28, color: LILA, ancho: 420 })}
          <div style={BOTON}>miarcana.com</div>
        </div>
      </div>
    </div>,
  );
}

/** Caja oscura fija; los textos entran encima, cada uno en su capa. */
function caja(arriba: number, alto: number) {
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
      <div style={{ position: "absolute", left: 50, top: arriba, width: 980, height: alto, borderRadius: 40, background: FONDO, border: "2px solid rgba(241,217,154,0.35)" }} />
    </div>,
  );
}

function linea(arriba: number, hijo: React.ReactNode) {
  return png(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: arriba, width: 1080, display: "flex", justifyContent: "center" }}>{hijo}</div>
    </div>,
  );
}

const cifra = (t: string, size: number, color = ORO) => <span style={{ fontFamily: "Cormorant", fontSize: size, color, lineHeight: 1 }}>{t}</span>;

/** Fechas de ejemplo, una por día: así ninguna emisión de «رقم حياتك» es igual a otra. */
const EJEMPLOS = ["14/03/1995", "27/08/1988", "05/11/2001", "19/06/1979", "30/01/1993", "08/09/1985", "22/12/1990", "11/04/1998", "03/07/1983", "16/02/2000", "25/10/1976", "09/05/1992", "12/06/1987", "28/11/1995"];

function sumaCifras(n: number) {
  return String(n).split("").reduce((a, c) => a + Number(c), 0);
}

/** «رقم حياتك» (20 s): gancho, una fecha de ejemplo que se suma cifra por cifra, los 9 números y la invitación. */
async function capasNumero(fecha: string) {
  const ejemplo = EJEMPLOS[dia(fecha) % EJEMPLOS.length];
  const cifras = ejemplo.replace(/\D/g, "").split("");
  const total = cifras.reduce((a, c) => a + Number(c), 0);
  const pasos = [`${cifras.join("+")} = ${total}`];
  let n = total;
  while (n > 9) {
    const sig = sumaCifras(n);
    pasos.push(`${String(n).split("").join(" + ")} = ${sig}`);
    n = sig;
  }
  const significados = ["القائد", "السلام", "المبدع", "البنّاء", "الحرية", "القلب", "الحكيم", "النجاح", "الكرم"];
  const fichas = [];
  for (let n = 1; n <= 9; n++) {
    fichas.push(
      <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 280, height: 150, margin: 8, borderRadius: 26, background: "rgba(241,217,154,0.08)", border: "1.5px solid rgba(241,217,154,0.45)" }}>
        {cifra(String(n), 70)}
        <div style={{ display: "flex", marginTop: 6 }}>{await bloque("ar", significados[n - 1], { size: 28, color: BLANCO })}</div>
      </div>,
    );
  }
  const moneda = (
    <div style={{ display: "flex", alignItems: "center", gap: 28, flexDirection: "row-reverse" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 150, height: 150, borderRadius: 999, background: "radial-gradient(circle, #fff4cf 0%, #f1d99a 45%, #b98d2c 100%)", boxShadow: "0 0 60px rgba(241,217,154,0.75)" }}>
        {cifra(String(n), 96, "#2a1a05")}
      </div>
      {await bloque("ar", `رقم حياتك ${"٠١٢٣٤٥٦٧٨٩"[n]}: ${significados[n - 1]}`, { size: 46, color: ORO, display: true, ancho: 560 })}
    </div>
  );
  return {
    duracion: 20,
    capas: [
      { n: "caja.png", b: await caja(1100, 650), inicio: 3.4, fin: 10.2 },
      { n: "ej.png", b: await linea(1138, await bloque("ar", "مثال: تاريخ الميلاد", { size: 32, color: LILA })), inicio: 3.5, fin: 10.2 },
      { n: "fecha.png", b: await linea(1200, cifra(ejemplo.split("/").join(" · "), 110)), inicio: 3.7, fin: 10.2 },
      ...(await Promise.all(pasos.slice(0, 2).map(async (p, i) => ({ n: `suma${i}.png`, b: await linea(1360 + i * 80, cifra(p, 58, BLANCO)), inicio: 5.2 + i * 1.2, fin: 10.2 })))),
      { n: "moneda.png", b: await linea(1560, moneda), inicio: 7.4, fin: 10.2, flota: 8 },
      {
        n: "rejilla.png",
        b: await png(
          <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 120 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 1000, padding: "26px 10px", borderRadius: 40, background: FONDO, border: "2px solid rgba(241,217,154,0.35)" }}>
              <div style={{ display: "flex", marginBottom: 10 }}>{await bloque("ar", "ما هو رقمك أنت؟", { size: 52, color: ORO, display: true })}</div>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", width: 960, flexDirection: "row-reverse" }}>{fichas}</div>
            </div>
          </div>,
        ),
        inicio: 10.2,
        fin: 14.6,
      },
      { n: "cta.png", b: await invitacion("numero"), inicio: 14.6, fin: 20 },
    ],
  };
}

/** «ورقة ميلادك» (17 s): gancho, tres cartas Arcana de cara que flotan y la invitación debajo. */
async function capasNacimiento(fecha: string) {
  const d = dia(fecha);
  const elegidas = [0, 1, 2].map((i) => CARTAS[(d * 3 + i * 7) % CARTAS.length]);
  const carta = async (id: string, ancho: number) => {
    const alto = Math.round(ancho * 1.5);
    const b = await sharp(await readFile(join(process.cwd(), "public", "cartas", "arcana", `${id}.webp`))).resize(ancho, alto).png().toBuffer();
    return png(
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
        <img src={`data:image/png;base64,${b.toString("base64")}`} width={ancho} height={alto} alt="" style={{ borderRadius: 18, border: "4px solid rgba(241,217,154,0.95)", boxShadow: "0 0 55px rgba(241,217,154,0.5)" }} />
      </div>,
      alto + 80,
      ancho + 80,
    );
  };
  return {
    duracion: 17,
    capas: [
      { n: "c1.png", b: await carta(elegidas[0], 250), inicio: 3.3, fin: 17, x: 40, y: 1000, flota: 12, fase: 0 },
      { n: "c2.png", b: await carta(elegidas[1], 280), inicio: 3.7, fin: 17, x: 380, y: 960, flota: 12, fase: 2.1 },
      { n: "c3.png", b: await carta(elegidas[2], 250), inicio: 4.1, fin: 17, x: 710, y: 1000, flota: 12, fase: 4.2 },
      { n: "pregunta.png", b: await linea(1520, await bloque("ar", "واحدة من ٢٢ ورقة هي ورقتك", { size: 44, color: ORO, display: true })), inicio: 4.6, fin: 7.6 },
      { n: "cta.png", b: await invitacion("nacimiento"), inicio: 7.6, fin: 17 },
    ],
  };
}

/** Una onda sinusoidal brillante, más ancha que la caja en un periodo: se desliza recortándola. */
async function onda(periodo: number, color: string, fase: number) {
  const ancho = 900 + periodo;
  const alto = 260;
  const puntos: string[] = [];
  for (let x = 0; x <= ancho; x += 4) puntos.push(`${x},${(alto / 2 - 95 * Math.sin((2 * Math.PI * x) / periodo + fase)).toFixed(1)}`);
  const ruta = `M${puntos.join(" L")}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><defs><filter id="b" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs><path d="${ruta}" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="16" filter="url(#b)"/><path d="${ruta}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** «إيقاعك الحيوي» (19 s): gancho, tres ondas que se mueven (energía, emociones, mente) y la invitación debajo. */
async function capasBiorritmo(fecha: string) {
  const giro = (dia(fecha) % 7) * 0.9;
  const ondas: [number, string, number, number][] = [
    [230, "#f1d99a", 0, 46],
    [280, "#ff8fb6", 1.3, 38],
    [330, "#b7a5ff", 2.6, 30],
  ];
  const capasOndas = [];
  for (const [i, [periodo, color, fase, vel]] of ondas.entries()) {
    capasOndas.push({ n: `onda${i}.png`, b: await onda(periodo, color, fase + giro * (i + 1)), inicio: 3.6 + i * 0.4, fin: 19, x: 90, y: 1060, filtro: `crop=900:260:'mod(t*${vel}\\,${periodo})':0` });
  }
  const etiquetas = [];
  for (const [t, c] of [["الطاقة", "#f1d99a"], ["المشاعر", "#ff8fb6"], ["العقل", "#b7a5ff"]] as const) {
    etiquetas.push(
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 12, flexDirection: "row-reverse" }}>
        <div style={{ width: 22, height: 22, borderRadius: 999, background: c, boxShadow: `0 0 14px ${c}` }} />
        {await bloque("ar", t, { size: 30, color: BLANCO })}
      </div>,
    );
  }
  return {
    duracion: 19,
    capas: [
      { n: "caja.png", b: await caja(1010, 400), inicio: 3.4, fin: 19 },
      // Línea de «hoy» al centro de la caja.
      {
        n: "hoy.png",
        b: await png(
          <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
            <div style={{ position: "absolute", left: 539, top: 1050, width: 2, height: 280, background: "rgba(236,230,247,0.55)" }} />
          </div>,
        ),
        inicio: 3.8,
        fin: 19,
      },
      ...capasOndas,
      { n: "leyenda.png", b: await linea(1340, <div style={{ display: "flex", gap: 44, flexDirection: "row-reverse" }}>{etiquetas}</div>), inicio: 4.6, fin: 19 },
      { n: "cta.png", b: await invitacion("biorritmo"), inicio: 8.4, fin: 19 },
    ],
  };
}

/** El video de un juego de fecha, en árabe. */
export async function videoFechaArabe(fecha: string, juego: JuegoFecha, opciones: { local?: string } = {}): Promise<Buffer> {
  const dir = await mkdtemp(join(tmpdir(), "sibila-fecha-"));
  try {
    const escena = ESCENAS[juego][dia(fecha) % ESCENAS[juego].length];
    const { escenaRuta, musica } = await insumos(dir, escena, opciones);
    const armado = juego === "numero" ? await capasNumero(fecha) : juego === "nacimiento" ? await capasNacimiento(fecha) : await capasBiorritmo(fecha);
    const base = [
      { n: "cabecera.png", b: await cabecera("ar", T[juego].etiqueta, T[juego].sub), inicio: 0.3, fin: armado.duracion },
      { n: "gancho.png", b: await gancho(juego, fecha), inicio: 0.4, fin: 3.4 },
    ];
    const todas = [...base, ...armado.capas];
    await writeFile(join(dir, "degradado.png"), await degradado());
    await Promise.all(todas.map((c) => writeFile(join(dir, c.n), c.b)));
    return await componer(
      dir,
      escenaRuta,
      musica,
      armado.duracion,
      todas.map((c) => {
        const { n, b: _b, ...resto } = c as typeof c & { x?: number; y?: number; flota?: number; fase?: number; filtro?: string };
        void _b;
        return { archivo: join(dir, n), ...resto };
      }),
      45 + (dia(fecha) % 3) * 20,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Texto del post. Cada uno lleva la frase que activa su respuesta automática, y ninguna otra. */
export function textoPostFecha(juego: JuegoFecha, red: "instagram" | "facebook") {
  const ruta = rutaIdioma("ar", juego === "biorritmo" ? "/biorritmo" : juego === "numero" ? "/numerologia" : "/tarot");
  const enlace = `miarcana.com${ruta}?utm_source=${red}&utm_medium=video&utm_campaign=sibila-fecha-${juego}`;
  const visitar = red === "instagram" ? "زوروا miarcana.com (الرابط في البايو) ✨" : `زوروا صفحتنا: ${enlace} ✨`;
  const cuerpo: Record<JuegoFecha, string> = {
    numero: `🔢 رقم حياتك مكتوب في تاريخ ميلادك\nاكتب تاريخ ميلادك في التعليقات (مثل: 14/03/1995) وستحسب لك سيبيلا رقم حياتك الآن ✨\n1 القائد · 2 السلام · 3 المبدع · 4 البنّاء · 5 الحرية · 6 القلب · 7 الحكيم · 8 النجاح · 9 الكرم\n${visitar}\n#رقم_حياتك #علم_الأرقام #تاريخ_الميلاد #سيبيلا #arcana`,
    nacimiento: `🃏 بطاقة التاروت الخاصة بميلادك\nورقة واحدة من ٢٢ ورقة اختارتك يوم وُلدت. اكتب تاريخ ميلادك في التعليقات (مثل: 14/03/1995) وستكشف لك سيبيلا ورقتك ومعناها ✨\n${visitar}\n#تاروت #ورقة_الميلاد #قراءة_التاروت #سيبيلا #arcana`,
    biorritmo: `🌊 إيقاعك الحيوي: ثلاث موجات تحرّكك\nالطاقة والمشاعر والعقل: لكلٍّ منها موجة تصعد وتهبط. اكتب تاريخ ميلادك في التعليقات (مثل: 14/03/1995) وسترسل لك سيبيلا موجاتك الثلاث وأفضل يوم في أسبوعك ✨\n${visitar}\n#إيقاعك_الحيوي #طاقة #سيبيلا #arcana`,
  };
  return cuerpo[juego];
}
