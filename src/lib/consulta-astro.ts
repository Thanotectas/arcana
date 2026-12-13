import "server-only";
import { calcularCarta, type DatosNacimiento } from "@/lib/astro/carta";
import { calcularRevolucion } from "@/lib/astro/revolucion";
import { NOMBRES_CUERPO, NOMBRES_ASPECTO, type Cuerpo } from "@/lib/astro/textos";
import { signoPorFecha } from "@/lib/zodiaco";
import { datoDeUsuario } from "@/lib/seguridad";
import { cartaVivo, fechasEn, prepararCarta, prepararCielo, prepararSinastria } from "@/lib/en-vivo-astro";
import type { GraficoVivo, PlanetaVivo } from "@/lib/en-vivo-graficos";

/**
 * Gráficos de la consulta con Sibila (chat y llamada): carta astral, revolución solar, cielo de hoy y sinastría,
 * calculados con las mismas efemérides de las lecturas pagadas. Devuelve el dibujo (la rueda animada del directo)
 * y los datos reales que Sibila lee, para que no invente posiciones.
 */
export const TIPOS_GRAFICO = ["carta", "revolucion", "cielo", "sinastria"] as const;
export type TipoGrafico = (typeof TIPOS_GRAFICO)[number];
export const esTipoGrafico = (v: unknown): v is TipoGrafico => (TIPOS_GRAFICO as readonly unknown[]).includes(v);

export interface PerfilAstro {
  nombre: string | null;
  fecha_nacimiento: string | null;
  hora_nacimiento: string | null;
  lugar_nacimiento: string | null;
  latitud: number | null;
  longitud: number | null;
  zona_horaria: string | null;
}

export type ResultadoGrafico = { grafico: GraficoVivo; entrada: string } | { falta: string };

const BOGOTA = { latitud: 4.711, longitud: -74.0721, zonaHoraria: "America/Bogota" };
const CUERPOS: Cuerpo[] = ["sol", "luna", "mercurio", "venus", "marte", "jupiter", "saturno", "urano", "neptuno", "pluton"];

/** Lo que la persona pide en su mensaje, para calcularlo antes de que Sibila responda. */
export function pideGrafico(texto: string): TipoGrafico | null {
  if (/revoluci[oó]n\s*solar|retorno\s*solar|solar\s*return|r[ée]volution\s*solaire|revolu[cç][aã]o\s*solar|güneş\s*dönüş|العودة\s*الشمسية|सूर्य\s*वापसी|वर्षफल/i.test(texto)) return "revolucion";
  if (/sinastr|synastr|compatib|kompatib|توافق|uyum|मिलान|अनुकूलता/i.test(texto)) return "sinastria";
  if (/carta\s*(astral|natal|astrol[oó]gica)|mapa\s*(astral|natal)|birth\s*chart|natal\s*chart|th[eè]me\s+(astral|natal)|doğum\s*haritas|خريط[ةه]\s*(ال)?فلكي|कुंडली|जन्म\s*कुंडली/i.test(texto)) return "carta";
  if (/tr[aá]nsito|transit|cielo\s*de\s*hoy|astros\s*(de\s*)?hoy|planetas\s*(de\s*)?hoy|hor[oó]scopo|horoscope|برج|राशिफल/i.test(texto)) return "cielo";
  return null;
}

/** Datos de nacimiento del perfil (con su ciudad ya ubicada al guardarlo). */
function natalDelPerfil(p: PerfilAstro): { datos: DatosNacimiento; completa: boolean; lugar: string | null } | null {
  if (!p.fecha_nacimiento) return null;
  const conLugar = p.latitud !== null && p.longitud !== null && Boolean(p.zona_horaria);
  const hora = p.hora_nacimiento?.slice(0, 5) ?? null;
  return {
    datos: {
      nombre: p.nombre ?? "",
      fecha: p.fecha_nacimiento,
      hora: hora ?? "12:00",
      horaDesconocida: !hora,
      lugar: p.lugar_nacimiento ?? "",
      ...(conLugar ? { latitud: p.latitud!, longitud: p.longitud!, zonaHoraria: p.zona_horaria! } : BOGOTA),
    },
    completa: Boolean(hora && conLugar),
    lugar: conLugar ? (p.lugar_nacimiento ? datoDeUsuario(p.lugar_nacimiento, 80) : null) : null,
  };
}

/** Todas las posiciones, para que Sibila lea la carta completa (el gráfico solo trae lo que se dibuja). */
function posiciones(datos: DatosNacimiento, completa: boolean) {
  const c = calcularCarta(datos);
  return [
    "Planetas:",
    ...c.planetas.filter((p) => CUERPOS.includes(p.cuerpo)).map((p) => `- ${NOMBRES_CUERPO[p.cuerpo]}: ${p.signo.nombre} ${p.grado}${completa ? `, casa ${p.casa}` : ""}${p.retrogrado ? " (retrógrado)" : ""}`),
    completa ? `Ascendente: ${c.ascendente.signo.nombre} ${c.ascendente.grado}. Medio Cielo: ${c.medioCielo.signo.nombre}.` : "Sin hora o sin ciudad: no hay Ascendente ni casas (dilo con naturalidad si hace falta).",
    "Aspectos:",
    ...c.aspectos.filter((a) => CUERPOS.includes(a.a) && CUERPOS.includes(a.b)).slice(0, 10).map((a) => `- ${NOMBRES_CUERPO[a.a]} ${NOMBRES_ASPECTO[a.tipo].toLowerCase()} ${NOMBRES_CUERPO[a.b]} (orbe ${a.orbe}°)`),
  ].join("\n");
}

const fechaCorta = (f: string) => f.split("-").reverse().join("/");

/**
 * Calcula el gráfico pedido. `texto` es lo que la persona dijo o escribió: si trae una fecha (u hora y ciudad), manda
 * sobre el perfil; en la sinastría, la fecha de la otra persona sale de ahí.
 */
export async function graficoConsulta(tipo: TipoGrafico, perfil: PerfilAstro | null, texto = ""): Promise<ResultadoGrafico> {
  const nombre = perfil?.nombre?.split(" ")[0] ?? "";
  const fechasTexto = fechasEn(texto);
  const natal = perfil ? natalDelPerfil(perfil) : null;

  if (tipo === "carta") {
    if (fechasTexto.length) {
      const r = await prepararCarta(nombre, texto);
      if (r) return r;
    }
    if (!natal) return { falta: "No tienes su fecha de nacimiento: pídesela (y si la sabe, la hora y la ciudad) para dibujar su carta." };
    const r = cartaVivo(natal.datos, natal.completa, natal.lugar);
    return { grafico: r.grafico, entrada: `${r.entrada}\n${posiciones(natal.datos, natal.completa)}` };
  }

  if (tipo === "revolucion") {
    if (!natal) return { falta: "No tienes su fecha de nacimiento: pídesela (con hora y ciudad si las sabe) para su revolución solar." };
    // El año que corre: del último cumpleaños al siguiente.
    const hoy = new Date();
    const [, mes, dia] = natal.datos.fecha.split("-").map(Number);
    const yaCumplio = hoy.getUTCMonth() + 1 > mes || (hoy.getUTCMonth() + 1 === mes && hoy.getUTCDate() >= dia);
    const anio = hoy.getUTCFullYear() - (yaCumplio ? 0 : 1);
    const lugar = { lugar: natal.datos.lugar || "su ciudad", latitud: natal.datos.latitud, longitud: natal.datos.longitud, zonaHoraria: natal.datos.zonaHoraria };
    const rs = calcularRevolucion(natal.datos, anio, lugar);
    const planetas: PlanetaVivo[] = rs.planetas
      .filter((p) => CUERPOS.includes(p.cuerpo as Cuerpo))
      .map((p) => ({ c: p.cuerpo as Cuerpo, lon: Math.round(p.longitud * 100) / 100, r: p.retrogrado }));
    const cartaRs = calcularCarta({ nombre, fecha: rs.fechaLocal, hora: rs.horaLocal, horaDesconocida: false, lugar: lugar.lugar, latitud: lugar.latitud, longitud: lugar.longitud, zonaHoraria: lugar.zonaHoraria });
    const aspectos = rs.aspectos.filter((a) => CUERPOS.includes(a.a) && CUERPOS.includes(a.b)).slice(0, 8);
    return {
      grafico: {
        tipo: "carta",
        planetas,
        asc: Math.round(cartaRs.ascendente.longitud * 100) / 100,
        mc: Math.round(cartaRs.medioCielo.longitud * 100) / 100,
        aspectos: aspectos.map((a) => ({ a: a.a, b: a.b, t: a.tipo })),
        fecha: `☉ ${anio}–${anio + 1}`,
        hora: rs.horaLocal,
        lugar: natal.lugar,
      },
      entrada: [
        `Revolución solar ${anio}: el Sol vuelve a su grado natal el ${fechaCorta(rs.fechaLocal)} a las ${rs.horaLocal}. Rige de su cumpleaños de ${anio} al de ${anio + 1}.`,
        `Carta natal: Sol en ${rs.natal.sol}, Luna en ${rs.natal.luna}${rs.natal.ascendente ? `, Ascendente ${rs.natal.ascendente}` : ""}.`,
        `Ascendente del año: ${cartaRs.ascendente.signo.nombre}${natal.completa ? ` (cae en su casa ${rs.ascEnCasaNatal} natal)` : ""}. Medio Cielo: ${cartaRs.medioCielo.signo.nombre}.`,
        "Planetas del año:",
        ...cartaRs.planetas.filter((p) => CUERPOS.includes(p.cuerpo)).map((p) => `- ${NOMBRES_CUERPO[p.cuerpo]}: ${p.signo.nombre}, casa ${p.casa}${p.retrogrado ? " (retrógrado)" : ""}`),
        "Aspectos del año:",
        ...aspectos.map((a) => `- ${NOMBRES_CUERPO[a.a]} ${NOMBRES_ASPECTO[a.tipo].toLowerCase()} ${NOMBRES_CUERPO[a.b]}`),
        natal.completa ? "" : "Sin hora o ciudad de nacimiento exactas: el momento del regreso y sus casas son orientativos (dilo con naturalidad).",
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  if (tipo === "cielo") {
    const fecha = fechasTexto[0] ?? natal?.datos.fecha;
    if (!fecha) return { falta: "No sabes su signo: pregúntale su fecha de nacimiento para mostrarle el cielo de hoy." };
    const [, mes, dia] = fecha.split("-").map(Number);
    const r = prepararCielo(signoPorFecha(mes, dia));
    return { grafico: r.grafico, entrada: `Cielo de hoy para su signo:\n${r.entrada}` };
  }

  // Sinastría: la fecha de la persona (perfil o la primera que dijo) y la de la otra persona.
  const propia = natal?.datos.fecha;
  const fechas = propia ? [propia, ...fechasTexto.filter((f) => f !== propia)] : fechasTexto;
  if (fechas.length < 2) return { falta: "Para la sinastría te falta la fecha de nacimiento de la otra persona (y la suya, si no la tienes): pídesela." };
  const r = prepararSinastria(nombre || "la persona", `${fechaCorta(fechas[0])} y ${fechaCorta(fechas[1])}`);
  if (!r) return { falta: "No pude leer las dos fechas: pídeselas de nuevo con día, mes y año." };
  return r;
}
