import "server-only";
import { NOMBRE_DIMENSION, describirPlanetas, type DimensionCompatibilidad, type PlanetasPersona } from "../astro/compatibilidad";
import { datoDeUsuario } from "../seguridad";
import type { OpcionesTexto, ImagenEntrada } from "../ia";
import type { TipoLectura } from "../creditos";
import { TIRADAS, resumenTirada, type CartaTirada, type TipoTirada } from "../tarot/tiradas";
import { MAZOS, esMazo, type IdMazo } from "../tarot/mazos";
import { calcularCarta, resumenCarta, type DatosNacimiento } from "../astro/carta";
import { resumenFiguras } from "../astro/figuras";
import { NOMBRES_CUERPO } from "../astro/textos";
import { SIGNIFICADO_NUMERO, type PerfilNumerologico } from "../numerologia";
import { resumenNumerologiaAvanzada } from "../numerologia-avanzada";
import { signoPorId } from "../zodiaco";
import { esIdioma, IDIOMA_PREDETERMINADO, type Idioma } from "../i18n/idiomas";
import { INSTRUCCION_ANEXO, resumenQuiromancia, type EntradaQuiromancia } from "../quiromancia";
import { getSupabaseAdmin } from "../supabase/admin";
import { resumenIChing, type ResultadoIChing } from "../iching";
import { resumenChino, type ResultadoChino } from "../chino";
import type { FuenteCruce } from "../cruce";
import type { EntradaSueno, ResultadoSueno } from "../suenos";
import { resumenSinastria, type ResultadoSinastria } from "../astro/sinastria";
import { instruccionFiguras } from "../oraculos/taza";
import { INSTRUCCION_SENALES } from "../oraculos/huevo";
import { manualPara } from "../conocimiento";
import { resumenChocolate, TRADICION_CHOCOLATE, INSTRUCCION_FIGURAS, type EntradaChocolate } from "../chocolate";
import { resumenVelas, TRADICION_VELAS, type EntradaVelas } from "../velas";
import { INSTRUCCION_RESTOS } from "../velas/restos";
import { resumenAura, TRADICION_AURA, type ResultadoAura } from "../aura";
import { resumenTabaco, TRADICION_TABACO, type EntradaTabaco } from "../tabaco";
import { INSTRUCCION_TABACO } from "../tabaco/senales";
import { TIRADAS_BARAJA, resumenBaraja, TRADICION_BARAJA } from "../oraculos/baraja";
import { TIRADAS_LENORMAND, resumenLenormand, TRADICION_LENORMAND } from "../oraculos/lenormand";
import { TIRADAS_RUNAS, resumenRunas, TRADICION_RUNAS } from "../oraculos/runas";
import { tiradaPorId, type ResultadoOraculo } from "../oraculos/comun";
import { resumenPendulo, TRADICION_PENDULO, type EntradaPendulo, type ResultadoPendulo } from "../oraculos/pendulo";
import { resumenMaya, TRADICION_MAYA, type ResultadoMaya } from "../oraculos/maya";
import { resumenCafe, resumenHuevo, TRADICION_CAFE, TRADICION_HUEVO, TRADICION_HUEVO_ANIO, type EntradaFoto } from "../oraculos/foto";
import { resumenRevolucion, type ResultadoRevolucion } from "../astro/revolucion";
import { resumenVidasPasadas, type ResultadoVidasPasadas } from "../astro/vidas-pasadas";
import { resumenAkashicos, type EntradaAkashicos, type ResultadoAkashicos } from "../akashicos";

import { promptSuerte } from "../suerte/prompt";
import { esSuerte, type EntradaSuerte, type ResultadoSuerte } from "../suerte/oferta";

import { PROMPTS_EXTERNOS } from "./externos";

export interface LecturaParaPrompt {
  tipo: TipoLectura;
  entrada: unknown;
  resultado: unknown;
}

export interface Prompt {
  usuario: string;
  sistemaExtra?: string;
  opciones: OpcionesTexto;
}

type Objeto = Record<string, unknown>;

const NOMBRE_SISTEMA_CRUCE: Record<FuenteCruce["sistema"], string> = {
  carta_astral: "Carta astral (astrología occidental)",
  numerologia: "Numerología pitagórica",
  chino: "Calendario chino",
  tarot: "Tarot",
  iching: "I Ching",
  quiromancia: "Quiromancia",
  suenos: "Interpretación de sueños",
  chocolate: "Lectura del chocolate",
  sinastria: "Sinastría (compatibilidad entre dos cartas astrales)",
};

/**
 * Sección de predicciones que lleva cada lectura: la gente que consulta quiere
 * saber qué le espera, en concreto y por áreas de su vida.
 */
function anuncio(titulo = "## Lo que se anuncia") {
  return `${titulo} (de 3 a 5 predicciones concretas, cada una en un párrafo corto que empieza con el área en negrita —**Amor**, **Dinero y trabajo**, **Familia y amistades**, **Cambios y viajes**, **Tu energía**—; usa solo las áreas que tu lectura sostenga, nombra el símbolo de donde sale cada una y dale un plazo amplio)`;
}

/**
 * Los sueños se leen distinto en cada cultura: además de la lectura simbólica general, Sibila usa los sentidos
 * tradicionales que la persona reconoce en su idioma (sin dictámenes religiosos ni miedo).
 */
const TRADICION_SUENOS_IDIOMA: Partial<Record<Idioma, string>> = {
  ar: "Tradición del lector: en el mundo árabe los sueños se leen con la tradición clásica de interpretación (los diccionarios de tafsir al-ahlam, como el atribuido a Ibn Sirin). Cuando un símbolo tenga allí un sentido conocido (agua, leche, miel, dientes, lluvia, serpiente, casarse, viajar), menciónalo como «en la tradición árabe de interpretación de sueños…», con respeto y sin dar dictámenes religiosos ni decir qué sueño viene de dónde. Nada de miedo.",
  tr: "Tradición del lector: en Turquía los sueños se leen con la tradición del rüya tabiri (los sentidos populares turcos de cada símbolo: agua clara, dientes que caen, oro, serpiente, casarse, ver a un difunto). Cuando un símbolo tenga un sentido conocido allí, menciónalo («en el rüya tabiri…»), sin dictámenes religiosos ni miedo.",
  id: "Tradición del lector: en Indonesia se usa mucho la tradición javanesa del primbon y los «arti mimpi» populares (dientes que caen, serpiente, agua, casarse, ver a un difunto). Cuando un símbolo tenga allí un sentido conocido, menciónalo como tradición («dalam primbon…»), con calma y sin anunciar desgracias.",
  hi: "Tradición del lector: en India se conoce el swapna shastra (la tradición hindú de los sueños: el momento de la noche en que se sueña, animales, agua, templos, dientes, serpientes). Cuando un símbolo tenga allí un sentido conocido, menciónalo como tradición («स्वप्न शास्त्र के अनुसार…»), sin remedios, rituales pagados ni miedo.",
  fr: "Tradición del lector: en el mundo francófono (Francia y África occidental) se reconocen la clave de los sueños europea y la lectura simbólica; en África occidental los sueños con antepasados y con agua tienen mucho peso. Menciónalo con respeto cuando aplique, sin miedo.",
};

/** En árabe y turco la tradición clásica de interpretación tiene sección propia: es lo que esos lectores buscan. */
const SECCION_CLASICA: Partial<Record<Idioma, string>> = {
  ar: "## En la tradición de tafsir al-ahlam (los tres o cuatro símbolos principales del sueño con el sentido que les dan los diccionarios clásicos árabes, como el atribuido a Ibn Sirin o el de al-Nabulsi, dicho como tradición; sin versículos, sin dictámenes religiosos y sin decir de dónde viene el sueño), ",
  tr: "## Rüya tabirine göre (los tres o cuatro símbolos principales con el sentido que les da el rüya tabiri tradicional turco, dicho como tradición; sin versículos ni dictámenes religiosos), ",
};

function idiomaDe(entrada: Objeto): Idioma {
  return esIdioma(entrada.idioma) ? entrada.idioma : IDIOMA_PREDETERMINADO;
}

/** Reconstruye el mensaje para el modelo a partir de una lectura guardada. */
export async function construirPrompt(l: LecturaParaPrompt): Promise<Prompt> {
  const entrada = (l.entrada ?? {}) as Objeto;
  const resultado = (l.resultado ?? {}) as Objeto;
  const idioma = idiomaDe(entrada);

  // Productos con módulo propio (kundli, weton, abjad, geomancia, Marsella, iskambil…).
  const externo = PROMPTS_EXTERNOS[l.tipo];
  if (externo) return externo(entrada, resultado, idioma);

  if (l.tipo in TIRADAS) {
    const tipo = l.tipo as TipoTirada;
    const mazo: IdMazo = esMazo(entrada.mazo) ? entrada.mazo : "rider";
    const cartas = (resultado.cartas ?? []) as CartaTirada[];
    const pregunta = datoDeUsuario(entrada.pregunta, 300);
    const extension =
      tipo === "tarot_carta"
        ? " Sé breve: máximo 250 palabras."
        : tipo === "tarot_tres"
          ? " Extensión: 500 a 650 palabras."
          : " Extensión: 800 a 1100 palabras.";
    return {
      usuario:
        `Interpreta esta tirada para la persona.\n\n${resumenTirada(tipo, cartas, pregunta, mazo)}\n\n` +
        (tipo === "tarot_carta"
          ? `Estructura: un breve encuadre, la carta y su mensaje, una predicción concreta para estos días (en amor, trabajo o lo que la carta toque, apoyada en la carta) y un consejo práctico.`
          : `Estructura: un breve encuadre, luego una sección por posición (## nombre de la posición — carta), ${anuncio()}${pregunta ? ", ## La respuesta a tu pregunta (directa: sí, no, todavía no o depende de qué, según las cartas)" : ""}, y un cierre con síntesis y un consejo práctico.`) +
        extension,
      sistemaExtra: MAZOS[mazo].tradicion,
      opciones: { idioma, effort: tipo === "tarot_celta" ? "medium" : "low", maxTokens: tipo === "tarot_celta" ? 4000 : tipo === "tarot_tres" ? 2200 : 1500, nivel: tipo === "tarot_celta" ? "premium" : "estandar" },
    };
  }

  if (l.tipo === "carta_astral") {
    const datos = entrada as unknown as DatosNacimiento;
    const carta = calcularCarta(datos);
    return {
      usuario:
        `Interpreta esta carta astral natal.\n\n${resumenCarta(carta)}\n${resumenFiguras(
          carta.planetas.map((p) => ({ cuerpo: p.cuerpo, longitud: p.longitud, casa: p.casa, signo: p.signo.id })),
          carta.aspectos,
          datos.horaDesconocida ? null : carta.casas.ascendente,
          (c) => NOMBRES_CUERPO[c],
        )}\n\n` +
        `Estructura sugerida: ## Tu esencia (Sol, Luna y Ascendente como trío, y el regente de la carta), ## Cómo piensas y te comunicas (Mercurio), ## Amor y valores (Venus), ## Energía y deseo (Marte), ## Expansión y límites (Júpiter y Saturno), ## Aspectos que marcan tu carta (los 3 o 4 más relevantes), ## Las figuras de tu carta (si hay stellium, gran trígono, T-cuadrada o gran cruz, qué significan; si no hay, sáltala), ## Tu temperamento (elementos, modalidades y hemisferios), ## Tu camino (Nodo Norte y Medio Cielo), ${anuncio("## Lo que tu carta anuncia")}, ## Síntesis.` +
        (datos.horaDesconocida ? " La hora es desconocida: no interpretes casas ni Ascendente, y menciona brevemente por qué." : "") +
        ` Extensión: 1300 a 1700 palabras.`,
      opciones: { idioma, effort: "medium", maxTokens: 5000, nivel: "premium" },
    };
  }

  if (l.tipo === "numerologia") {
    const perfil = resultado as unknown as PerfilNumerologico;
    const describir = (n: number) => `${n} (${SIGNIFICADO_NUMERO[n]?.titulo ?? ""}: ${SIGNIFICADO_NUMERO[n]?.resumen ?? ""})`;
    return {
      usuario:
        `Interpreta este perfil numerológico pitagórico.\n\nNombre: ${datoDeUsuario(entrada.nombre, 120)}\nFecha de nacimiento: ${String(entrada.fecha ?? "")}\n` +
        `Camino de vida: ${describir(perfil.caminoDeVida)}\nNúmero de expresión: ${describir(perfil.expresion)}\n` +
        `Impulso del alma: ${describir(perfil.almaOImpulso)}\nPersonalidad: ${describir(perfil.personalidad)}\n` +
        `Número de cumpleaños: ${describir(perfil.cumpleanos)}\nAño personal actual: ${perfil.anioPersonal}\n${resumenNumerologiaAvanzada(String(entrada.nombre ?? ""), String(entrada.fecha ?? ""), perfil.anioPersonal)}\n\n` +
        `Estructura: una sección por número (## Camino de vida N, etc.), cómo interactúan entre sí, ## Tu etapa actual (el pináculo y el desafío de la etapa en que está la persona, y lo que viene en la siguiente), ## Fuerzas y lecciones (las flechas de su cuadrícula, las lecciones kármicas, la pasión oculta y, si hay, la deuda kármica, sin tono fatalista), ${anuncio("## Lo que trae tu año personal")} (apóyate sobre todo en el año y el mes personal), y un cierre. Extensión: 900 a 1150 palabras.`,
      opciones: { idioma, effort: "low", maxTokens: 3800 },
    };
  }

  if (l.tipo === "quiromancia") {
    const e = entrada as unknown as EntradaQuiromancia;
    const imagen = await descargarPalma(e.foto);
    return {
      usuario:
        `Lee la palma de la mano de la foto adjunta.\n\n${resumenQuiromancia(e)}\n\n` +
        `Primero describe con honestidad lo que sí se distingue en la imagen (forma de la mano y dedos, líneas principales, montes visibles); si la foto no permite ver algo, dilo sin inventar. ` +
        `Estructura: ## Lo que veo en tu mano, ## Línea de la vida, ## Línea de la cabeza, ## Línea del corazón, ## Línea del destino (o su ausencia), ## Montes y forma de la mano, ${anuncio("## Lo que anuncia tu mano")} (en quiromancia: ramas, islas, cruces y bifurcaciones de las líneas hablan de amores, cambios de rumbo y etapas; nómbralos si se ven), ## Síntesis y consejo. ` +
        `Recuerda: nada de diagnósticos médicos ni de duración de la vida; la línea de la vida habla de vitalidad y cambios, no de años. Extensión: 850 a 1100 palabras.\n\n` +
        INSTRUCCION_ANEXO,
      opciones: { idioma, effort: "medium", maxTokens: 4200, imagenes: imagen ? [imagen] : [], nivel: "premium", conocimiento: manualPara("mano", idioma) },
    };
  }

  if (l.tipo === "iching") {
    const r = resultado as unknown as ResultadoIChing;
    const pregunta = datoDeUsuario(entrada.pregunta, 300);
    return {
      usuario:
        `Interpreta esta consulta al I Ching.\n\n${resumenIChing(r, pregunta)}\n\n` +
        `Estructura: ## El hexagrama y tu pregunta (qué situación describe), ## El Juicio, ## La Imagen (el consejo de conducta), ` +
        (r.mutantes.length ? `## Las líneas mutantes (una por una, con su texto tradicional y qué te dice), ## Hacia dónde se mueve (el hexagrama resultante), ` : "") +
        `${anuncio()} (sobre todo a partir del hexagrama resultante: hacia dónde va la situación si se sigue el consejo), ## Síntesis y consejo práctico. El I Ching responde: di con claridad hacia dónde se mueve la situación y luego el consejo de conducta. Extensión: ${r.mutantes.length ? "700 a 900" : "500 a 650"} palabras.`,
      sistemaExtra:
        "Tradición del I Ching según la traducción de Richard Wilhelm: el hexagrama presente describe la situación; las líneas mutantes son el consejo concreto y tienen prioridad; el hexagrama resultante indica la tendencia si se sigue el consejo.",
      opciones: { idioma, effort: "medium", maxTokens: 3200 },
    };
  }

  if (l.tipo === "chino") {
    const r = resultado as unknown as ResultadoChino;
    return {
      usuario:
        `Interpreta este perfil del calendario chino (astrología china tradicional).\n\n${resumenChino(r, datoDeUsuario(entrada.nombre, 80) || "la persona")}\n\n` +
        `Estructura: ## Tu animal y tu elemento (carácter del animal y cómo lo matiza el elemento del año), ` +
        (r.animalHora ? `## Tu animal secreto (lo que la hora revela de tu mundo íntimo), ` : "") +
        `## Afinidades y choques (con quién fluyes y con quién chocas, en amor, amistad y trabajo), ## Tu año en curso (qué pide este ${r.anioActual.anio} a tu animal, con consejo concreto), ${anuncio(`## Lo que ${r.anioActual.anio} te anuncia`)}, ## Síntesis. ` +
        `Usa la tradición (cinco elementos, yin y yang, triángulos de afinidad) sin fatalismos. Extensión: 650 a 850 palabras.`,
      opciones: { idioma, effort: "low", maxTokens: 2800 },
    };
  }

  if (l.tipo === "cruce") {
    const fuentes = ((resultado.fuentes as FuenteCruce[] | undefined) ?? []).slice(0, 2);
    const pregunta = datoDeUsuario(entrada.pregunta, 300);
    const bloque = (f: FuenteCruce, n: number) =>
      `=== SISTEMA ${n}: ${NOMBRE_SISTEMA_CRUCE[f.sistema]} ===\n${f.resumen}` + (f.extracto ? `\nSíntesis de la lectura anterior de este sistema: ${f.extracto}` : "");
    return {
      usuario:
        `Lectura cruzada: combina dos sistemas distintos sobre la misma persona y busca lo que uno confirma, matiza o contradice del otro.\n\n` +
        fuentes.map(bloque).join("\n\n") + "\n\n" +
        (pregunta ? `Pregunta de la persona: ${pregunta}\n\n` : "") +
        `Estructura: ## Lo que los dos sistemas dicen a la vez (los acuerdos, con el símbolo concreto de cada lado), ## Donde se matizan (qué añade cada uno que el otro no ve), ## La tensión (si hay contradicción, explícala y qué significa vivirla), ` +
        (pregunta ? `## Respuesta a tu pregunta (desde los dos sistemas), ` : "") +
        `${anuncio("## Lo que los dos sistemas anuncian")} (las predicciones en las que ambos coinciden pesan más: dilo), ## Síntesis cruzada y un consejo práctico. Nombra siempre de qué sistema sale cada idea. No repitas las lecturas anteriores: úsalas como base. Extensión: 800 a 1100 palabras.`,
      opciones: { idioma, effort: "medium", maxTokens: 4000, nivel: "premium" },
    };
  }

  if (l.tipo === "chocolate") {
    const e = entrada as unknown as EntradaChocolate;
    const [imagen, extras] = await Promise.all([descargarPalma(e.foto), fotosExtraDe(e)]);
    return {
      usuario:
        `Lee la taza de chocolate de la foto adjunta. Mira la imagen con calma y detalle antes de escribir.\n\n${resumenChocolate(e)}\n\n` +
        `Estructura: ## Lo que veo en tu taza (un recorrido descriptivo y concreto por la taza: cómo quedó la espuma y el poso, zonas densas y zonas limpias, y cada mancha o figura que sí se distingue, con su posición exacta: cerca del borde o del fondo, del lado del asa, enfrente, a la derecha o a la izquierda; su tamaño, su nitidez y a qué se parece; nombra al menos cinco elementos si la foto lo permite), ` +
        `## Figura por figura (cada figura con su sentido tradicional, por qué su posición importa y lo que puede decir para esta persona; una entrada por figura), ## Cómo se relacionan (qué historia cuentan juntas las figuras: de dónde viene, qué está pasando, hacia dónde va), ` +
        `## Lo que la taza responde (si hubo pregunta, la respuesta clara; si no, el mensaje del momento), ${anuncio("## Lo que la taza anuncia")}, ## Un consejo para los próximos días. ` +
        `Sé descriptiva y específica: la persona debe poder mirar su taza y reconocer cada cosa que nombras. Extensión: 800 a 1100 palabras.\n\n` +
        INSTRUCCION_FIGURAS +
        notaAngulos(extras.length, "la taza"),
      sistemaExtra: TRADICION_CHOCOLATE,
      opciones: { idioma, effort: "high", maxTokens: 4200, imagenes: [...(imagen ? [imagen] : []), ...extras], nivel: "premium", conocimiento: manualPara("taza", idioma) },
    };
  }

  if (l.tipo === "velas") {
    const e = entrada as unknown as EntradaVelas;
    const [imagen, extras] = await Promise.all([descargarPalma(e.foto), fotosExtraDe(e)]);
    return {
      usuario:
        `Interpreta los restos de esta vela ritual (foto adjunta).\n\n${resumenVelas(e)}\n\n` +
        `Estructura: ## Lo que veo en los restos (cera, hollín, mecha, figuras, con honestidad), ## Lo que dijo la llama (las señales que la persona observó, leídas una por una), ## Cómo avanza tu intención (síntesis del ritual: qué está fluyendo, qué resiste), ## Lo que la vela anuncia (si la intención se cumplirá, cuándo se empezará a notar, con plazo amplio, y qué la frena si algo la frena), ## Qué hacer ahora (un paso concreto para los próximos días y, si conviene, si repetir el ritual y con qué color o fase lunar). ` +
        `Extensión: 600 a 800 palabras.\n\n` +
        INSTRUCCION_RESTOS +
        notaAngulos(extras.length, "los restos de la vela"),
      sistemaExtra: TRADICION_VELAS,
      opciones: { idioma, effort: "medium", maxTokens: 3500, imagenes: [...(imagen ? [imagen] : []), ...extras], nivel: "premium", conocimiento: manualPara("velas", idioma) },
    };
  }

  if (l.tipo === "aura") {
    const r = resultado as unknown as ResultadoAura;
    const nombre = datoDeUsuario(String(entrada.nombre ?? ""), 80) || "la persona";
    return {
      usuario:
        `Interpreta el aura de esta persona a partir de su test y su Sol natal.\n\n${resumenAura(r, nombre)}\n\n` +
        `Estructura: ## Tu color (el principal: cómo se ve y se siente tu energía hoy, con ejemplos de la vida diaria), ## El matiz (el secundario: cómo acompaña o equilibra al principal), ## Lo que te nutre y lo que te drena (ambientes, personas, hábitos, según tus colores), ## Lo que tienes apagado (los colores de puntaje bajo, como invitación, no como falta), ${anuncio("## Lo que tu aura atrae")} (qué personas, oportunidades y situaciones tiende a atraer tu energía en las próximas semanas), ## Cómo cuidar tu aura esta semana (tres gestos concretos: un color para vestir o rodearte, un lugar, una práctica breve), ## Síntesis en una frase que la persona pueda compartir. ` +
        `Usa el nombre de la persona. Extensión: 650 a 850 palabras.`,
      sistemaExtra: TRADICION_AURA,
      opciones: { idioma, effort: "medium", maxTokens: 3200 },
    };
  }

  if (l.tipo === "tabaco") {
    const e = entrada as unknown as EntradaTabaco;
    const [imagen, extras] = await Promise.all([descargarPalma(e.foto), fotosExtraDe(e)]);
    return {
      usuario:
        `Lee el tabaco de la foto adjunta. Mira la imagen con detalle antes de escribir.\n\n${resumenTabaco(e)}\n\n` +
        `Estructura: ## Lo que veo en tu tabaco (descripción concreta: color y forma de la ceniza, cómo va la quema, marcas de la capa, la punta, el humo si se ve; dónde está cada cosa), ## Señal por señal (cada una con su sentido tradicional y lo que puede decir para esta persona), ## Lo que el tabaco responde (si hubo pregunta, la respuesta; si no, el mensaje del momento), ${anuncio("## Lo que el tabaco anuncia")}, ## Un consejo para los próximos días. ` +
        `Extensión: 600 a 850 palabras.\n\n` +
        INSTRUCCION_TABACO +
        notaAngulos(extras.length, "el tabaco"),
      sistemaExtra: TRADICION_TABACO,
      opciones: { idioma, effort: "medium", maxTokens: 3900, imagenes: [...(imagen ? [imagen] : []), ...extras], nivel: "premium", conocimiento: manualPara("tabaco", idioma) },
    };
  }

  if (l.tipo === "baraja_espanola" || l.tipo === "lenormand" || l.tipo === "runas") {
    const r = resultado as unknown as ResultadoOraculo;
    const pregunta = String(entrada.pregunta ?? "");
    const datos = {
      baraja_espanola: { tiradas: TIRADAS_BARAJA, resumen: resumenBaraja, tradicion: TRADICION_BARAJA, que: "esta tirada de baraja española", anuncia: "## Lo que las cartas anuncian" },
      lenormand: { tiradas: TIRADAS_LENORMAND, resumen: resumenLenormand, tradicion: TRADICION_LENORMAND, que: "esta tirada de Lenormand", anuncia: "## Lo que el Lenormand anuncia" },
      runas: { tiradas: TIRADAS_RUNAS, resumen: resumenRunas, tradicion: TRADICION_RUNAS, que: "esta tirada de runas", anuncia: "## Lo que las runas anuncian" },
    }[l.tipo];
    const tirada = tiradaPorId(datos.tiradas, r.tirada) ?? datos.tiradas[0];
    const corta = tirada.posiciones.length === 1;
    const frase = l.tipo === "lenormand" ? "## La frase de las cartas (lo que dicen juntas, en dos o tres líneas, como respuesta directa), " : "";
    return {
      usuario:
        `Interpreta ${datos.que} para la persona.\n\n${datos.resumen(tirada, r.piezas, pregunta)}\n\n` +
        `Estructura: ${frase}## ${corta ? "La respuesta" : "Pieza por pieza"} (${corta ? "la pieza, su imagen y lo que responde a la pregunta" : "cada posición con su pieza, su sentido tradicional y lo que dice para esta persona"}), ` +
        (corta ? "" : "## Cómo se hablan (la historia que cuentan juntas), ") +
        `## Respuesta a tu pregunta (clara: sí, no o depende de qué, y por qué), ${anuncio(datos.anuncia)}, ## Consejo para los próximos días. ` +
        `Extensión: ${corta ? "350 a 500" : "600 a 850"} palabras.`,
      sistemaExtra: datos.tradicion,
      opciones: { idioma, effort: "low", maxTokens: corta ? 1800 : 3000 },
    };
  }

  if (l.tipo === "pendulo") {
    const e = entrada as unknown as EntradaPendulo;
    const r = resultado as unknown as ResultadoPendulo;
    return {
      usuario:
        `Explica la respuesta del péndulo.\n\n${resumenPendulo(e, r)}\n\n` +
        `Estructura: ## Lo que dijo el péndulo (la respuesta en una frase, sin rodeos), ## Lo que significa para ti (qué hay detrás de esta respuesta, en concreto), ## Una señal para confirmarlo (algo reconocible que la persona puede notar en los próximos días), ## Tu siguiente paso. ` +
        `Extensión: 180 a 280 palabras.`,
      sistemaExtra: TRADICION_PENDULO,
      opciones: { idioma, effort: "low", maxTokens: 900 },
    };
  }

  if (l.tipo === "maya") {
    const r = resultado as unknown as ResultadoMaya;
    const nombre = String(entrada.nombre ?? "");
    return {
      usuario:
        `Interpreta el kin maya de esta persona.\n\n${resumenMaya(r, nombre, String(entrada.fecha ?? ""))}\n\n` +
        `Estructura: ## Tu kin (quién eres según tu sello y tu tono, con ejemplos de la vida diaria), ## Tu sello solar (su acción, su poder y su esencia; luces y sombras), ## Tu tono galáctico (cómo actúas y la pregunta que te acompaña), ## Tu oráculo (guía, análogo, antípoda y oculto: una entrada breve para cada uno y cómo reconocerlos en las personas que te rodean), ## Tu nawal en la cuenta k'iche' (lo que añade la tradición viva), ## La energía de hoy (el kin del día y cómo te toca), ${anuncio("## Lo que tu kin anuncia")}, ## Síntesis. ` +
        `Usa el nombre de la persona. Extensión: 800 a 1000 palabras.`,
      sistemaExtra: TRADICION_MAYA,
      opciones: { idioma, effort: "low", maxTokens: 3400 },
    };
  }

  // El huevo de Año Nuevo (/suerte): se lee como la suerte del año, con su propio manual; nunca como limpia.
  if (esSuerte(l)) {
    const e = entrada as unknown as EntradaSuerte;
    const [foto, extras] = await Promise.all([descargarPalma(e.foto), fotosExtraDe(e)]);
    if (!foto) throw new Error("No se pudo leer la foto del vaso.");
    return promptSuerte(e, resultado as ResultadoSuerte, [foto, ...extras], extras.length);
  }

  if (l.tipo === "cafe" || l.tipo === "huevo") {
    const e = entrada as unknown as EntradaFoto;
    const imagen = await descargarPalma(e.foto);
    const esCafe = l.tipo === "cafe";
    // Café: fotos extra de los lados y del plato (tradición turca: el plato también se lee).
    const extras = await fotosExtraDe(e);
    const notaExtras = !esCafe
      ? notaAngulos(extras.length, "el vaso")
      : extras.length
      ? `\n\nAdemás de la foto principal (el fondo de la taza) van ${extras.length} foto(s) más: los lados de la taza${extras.length > 1 ? " y el plato" : " o el plato"}. Léelas también: en la tradición turca (kahve falı) los lados hablan de lo que se acerca y el plato de cómo se resuelve; nómbralo en «Lo que veo en tu taza».`
      : "";
    return {
      usuario: esCafe
        ? `Lee la borra del café de la foto adjunta. Mira la imagen con detalle antes de escribir.\n\n${resumenCafe(e)}\n\n` +
          `Estructura: ## Lo que veo en tu taza (recorrido concreto: zonas limpias y zonas de borra espesa, y cada figura que sí se distingue, con su posición: borde o fondo, lado del asa o enfrente, si sube o baja; al menos cinco elementos si la foto lo permite), ## Figura por figura (su sentido tradicional y lo que puede decir para esta persona), ## Cómo se relacionan (la historia que cuentan juntas), ## Lo que el café responde (la pregunta, o el mensaje del momento), ${anuncio("## Lo que el café anuncia")}, ## Un consejo para los próximos días. ` +
          `Sé descriptiva y específica: la persona debe poder mirar su taza y reconocer lo que nombras. Extensión: 800 a 1100 palabras.\n\n` +
          instruccionFiguras(true) +
          notaExtras
        : e.anioNuevo
        ? `Lee la clara de Año Nuevo de la foto adjunta (el vaso de la noche del 31 de diciembre). Mira la imagen con detalle antes de escribir.\n\n${resumenHuevo(e)}\n\n` +
          `Estructura: ## Lo que veo en el vaso (cada figura que forma la clara, con su posición: arriba, al centro, al fondo, si sube hacia la superficie), ## Figura por figura (su sentido tradicional en la noche de Año Nuevo y lo que puede decir para esta persona), ## Cómo viene tu año (casa y familia, amor, trabajo y dinero, viajes: solo los temas que las figuras tocan), ${anuncio("## Lo que el vaso anuncia")}, ## Un gesto para empezar el año (qué hacer con el agua y una intención sencilla para enero). ` +
          `Extensión: 600 a 850 palabras.\n\n` +
          INSTRUCCION_SENALES +
          notaExtras
        : `Lee el huevo de esta limpia (foto adjunta del vaso). Mira la imagen con detalle antes de escribir.\n\n${resumenHuevo(e)}\n\n` +
          `Estructura: ## Lo que veo en el vaso (la yema, la clara, burbujas, hilos, manchas y figuras, con su posición: arriba, abajo, alrededor), ## Señal por señal (su sentido tradicional y lo que dice de tu energía), ## Lo que la limpia se llevó (lo que soltaste y cómo puedes sentirte en los próximos días), ${anuncio("## Lo que el huevo anuncia")}, ## Cómo cerrar la limpia (qué hacer con el agua y el huevo, y un gesto de protección sencillo para esta semana). ` +
          `Extensión: 600 a 850 palabras.\n\n` +
          INSTRUCCION_SENALES +
          notaExtras,
      sistemaExtra: esCafe ? TRADICION_CAFE : e.anioNuevo ? TRADICION_HUEVO_ANIO : TRADICION_HUEVO,
      opciones: { idioma, effort: esCafe ? "high" : "medium", maxTokens: esCafe ? 4600 : 3900, imagenes: [...(imagen ? [imagen] : []), ...extras], nivel: "premium", conocimiento: manualPara(esCafe ? "taza" : "huevo", idioma) },
    };
  }

  if (l.tipo === "akashicos") {
    const e = entrada as unknown as EntradaAkashicos;
    const r = resultado as unknown as ResultadoAkashicos;
    return {
      usuario:
        `Haz una lectura de registros akáshicos para esta persona, sobre su pregunta.\n\n${resumenAkashicos(e, r)}\n\n` +
        `Estructura: ## Se abren tus registros (una invocación breve y serena con tus propias palabras, nombrando a la persona por su nombre completo: pides permiso para leer su registro con amor y verdad), ` +
        `## Lo que tu alma quiere que sepas (el mensaje central, ligado a su número del alma), ` +
        `## Sobre tu pregunta (respóndela de frente: lo que el registro muestra, qué hay detrás de la situación y qué está en sus manos; con imágenes concretas y sin rodeos), ` +
        `## El patrón que se repite (el aprendizaje o acuerdo del alma que está en juego: de dónde viene, por qué vuelve y cómo se transforma), ` +
        `## Mensaje de tus guías (la carta del Oráculo de los Ángeles, enlazada con su pregunta), ` +
        `## Lo que puedes hacer ahora (tres pasos concretos para estas semanas), ` +
        `## Se cierran tus registros (cierre breve de agradecimiento y una frase para que la persona repita). ` +
        `Usa el nombre de la persona. Extensión: 900 a 1200 palabras.`,
      sistemaExtra:
        "Registros akáshicos: según la tradición espiritual, son la memoria del alma, donde queda todo lo que ha vivido, sentido y acordado. Se leen con amor, sin juicio y sin miedo: el registro no condena, muestra. Habla como quien lee con reverencia, cálida y directa. Es una lectura espiritual y simbólica: no la presentes como un hecho comprobado. No hables en nombre de personas fallecidas ni transmitas mensajes suyos como si fueran literales; puedes hablar del vínculo y de lo que el alma de la persona necesita sanar. Si la pregunta es de salud, embarazo, asuntos legales o dinero urgente, responde desde lo emocional y recomienda con suavidad buscar a quien corresponda.",
      opciones: { idioma, effort: "medium", maxTokens: 4200, nivel: "premium" },
    };
  }

  if (l.tipo === "vidas_pasadas") {
    const r = resultado as unknown as ResultadoVidasPasadas;
    const natal = entrada as unknown as DatosNacimiento;
    return {
      usuario:
        `Haz la lectura de vidas pasadas de esta persona (reencarnación y karma).\n\n${resumenVidasPasadas(r, natal)}\n\n` +
        `Estructura: ## Quién fuiste (a partir del Nodo Sur por signo${natal.horaDesconocida ? "" : " y casa"} y los planetas que lo acompañan, cuenta en segunda persona una vida pasada posible, con época, tipo de lugar, oficio o papel y lo que la marcó; que se sienta como un recuerdo, no como un dato), ` +
        `## Lo que trajiste contigo (los talentos que ya dominas y los patrones que repites sin darte cuenta: Nodo Sur, retrógrados${natal.horaDesconocida ? "" : ", casa 12"}), ` +
        `## Tu karma en los números (las deudas kármicas y las lecciones de su nombre: qué vino a saldar y a aprender; si no tiene deudas, dilo como una buena noticia), ` +
        `## Las cartas de tu memoria (las tres cartas, una por posición, enlazadas con lo anterior), ` +
        `## Saturno y Plutón: la lección que vuelve (qué situación se repite en su vida y cómo se rompe el ciclo), ` +
        `## Almas que reconoces (cómo se reconocen los vínculos de otras vidas: la persona que sientes que ya conocías, la relación que se repite; sin nombres ni promesas), ` +
        `## Hacia dónde va tu alma (Nodo Norte: el camino de esta vida, con un paso concreto para empezar), ` +
        `## Un ritual para soltar el pasado (sencillo, con lo que hay en casa). ` +
        (natal.horaDesconocida ? "La hora es desconocida: no hay casas; apóyate en los signos y dilo una vez. " : "") +
        `Usa el nombre de la persona. Extensión: 1100 a 1500 palabras.`,
      sistemaExtra:
        "Astrología kármica y reencarnación: el Nodo Sur describe lo que el alma ya vivió y domina (su zona cómoda), el Nodo Norte lo que vino a desarrollar; Saturno marca la lección que se repite y Plutón lo que muere y renace; la casa 12 guarda la memoria del alma; los retrógrados son asuntos que vuelven. En numerología, las deudas 13, 14, 16 y 19 son karma por saldar y los números ausentes del nombre, lecciones. Es una lectura espiritual y simbólica: cuenta la vida pasada con imágenes vivas y concretas, pero nunca la presentes como un hecho comprobado ni des nombres, fechas exactas o lugares históricos precisos. Nada de miedo ni de castigos: el karma se cuenta como aprendizaje.",
      opciones: { idioma, effort: "medium", maxTokens: 4600, nivel: "premium" },
    };
  }

  if (l.tipo === "revolucion_solar") {
    const r = resultado as unknown as ResultadoRevolucion;
    const natal = entrada as unknown as DatosNacimiento;
    return {
      usuario:
        `Interpreta esta revolución solar: es la predicción del año de la persona, de un cumpleaños al siguiente.\n\n${resumenRevolucion(r, natal)}\n\n` +
        `Estructura: ## El tono de tu año (el Ascendente de la revolución${natal.horaDesconocida ? "" : " y la casa natal donde cae"}: qué clima tendrá el año y dónde se jugará), ## Dónde brilla tu Sol (la casa del Sol en la revolución: el área protagonista), ## Tus emociones este año (la Luna), ## Amor y vínculos (Venus, la casa 7 y la 5), ## Dinero y trabajo (casas 2, 6 y 10, Júpiter y Saturno), ## Cambios, viajes y aprendizajes (casas 3, 9 y 4, Urano), ## Los aspectos que marcan el año (los 3 o 4 más fuertes, en la vida real), ## Mes a mes (una línea por trimestre: qué se mueve en cada uno, con plazos amplios), ${anuncio(`## Lo que se anuncia para ${r.anio}-${r.anio + 1}`)}, ## Síntesis y un consejo para el año. ` +
        (natal.horaDesconocida ? "La hora de nacimiento es desconocida: las casas son orientativas; dilo una vez y apóyate más en signos y aspectos. " : "") +
        `Usa el nombre de la persona. Extensión: 1300 a 1700 palabras.`,
      sistemaExtra:
        "Revolución solar (técnica predictiva clásica): la carta del regreso del Sol a su grado natal describe el año. El Ascendente de la revolución da el tono; la casa del Sol, el área protagonista; la Luna, el clima emocional; los planetas angulares (casas 1, 4, 7, 10) pesan más; Júpiter abre y Saturno exige. Habla de lo que viene con franqueza y por áreas, con plazos amplios, sin fatalismos.",
      opciones: { idioma, effort: "medium", maxTokens: 5200, nivel: "premium" },
    };
  }

  if (l.tipo === "sinastria") {
    const r = resultado as unknown as ResultadoSinastria;
    const nombreA = datoDeUsuario(r.a.nombre, 80) || "A";
    const nombreB = datoDeUsuario(r.b.nombre, 80) || "B";
    return {
      usuario:
        `Interpreta esta sinastría (compatibilidad entre dos cartas astrales completas).\n\n${resumenSinastria(r)}\n\n` +
        `Estructura: ## Quiénes son (el temperamento de cada uno en tres líneas: Sol, Luna y Ascendente si lo hay), ## Lo que los une (los aspectos armónicos más fuertes, nombrando los planetas y qué se siente en la vida real), ## Donde chocan (los aspectos tensos, sin dramatizar: qué fricción concreta y cómo se trabaja), ## En el amor y el deseo (Venus, Marte, Luna), ## En la convivencia y el tiempo (Saturno, Júpiter, estabilidad; solapamientos de casas si los hay), ## Lo que se anuncia para esta relación (si tiene futuro y de qué tipo: pasión que dura poco, compañía larga, amistad; qué etapa viene y qué la pondrá a prueba, con plazos amplios), ## Síntesis y un consejo para ${nombreA} y otro para ${nombreB}. ` +
        `Usa los nombres de las dos personas. El puntaje es orientativo: explícalo, no lo repitas como veredicto. Extensión: 900 a 1200 palabras.`,
      sistemaExtra:
        "Sinastría clásica: los contactos Sol-Luna, Luna-Luna y Venus-Marte pesan más; las conjunciones y trígonos unen, las cuadraturas tensan y las oposiciones atraen con fricción; Saturno da duración o frialdad según el aspecto. Habla de dinámicas y de lo que anuncian, con franqueza; aun así, ninguna sinastría condena ni garantiza una relación.",
      opciones: { idioma, effort: "medium", maxTokens: 5000, nivel: "premium" },
    };
  }

  if (l.tipo === "suenos") {
    const e = entrada as unknown as EntradaSueno;
    const r = resultado as unknown as ResultadoSueno;
    const emociones: Record<string, string> = { paz: "paz", alegria: "alegría", miedo: "miedo", angustia: "angustia", tristeza: "tristeza", confusion: "confusión", nostalgia: "nostalgia", deseo: "deseo" };
    const diario = r.previos?.length
      ? "\n\nDIARIO DE SUEÑOS (sueños anteriores de la misma persona, del más reciente al más antiguo; búscales hilo si lo hay, sin repetir lo ya dicho):\n" +
        r.previos.map((p) => `- ${p.fecha} · ${datoDeUsuario(p.titulo, 100)}: ${datoDeUsuario(p.extracto, 240)}`).join("\n")
      : "";
    return {
      usuario:
        `Interpreta este sueño.\n\nEl sueño, contado por la persona: ${datoDeUsuario(e.texto, 2000)}\n` +
        (e.emocion ? `Cómo se sintió al despertar: ${emociones[e.emocion] ?? e.emocion}.\n` : "") +
        (e.recurrente ? "Es un sueño recurrente.\n" : "") +
        (e.fecha ? `Fecha del sueño: ${e.fecha}.\n` : "") +
        diario +
        `\n\nEstructura: ## Lo que tu sueño cuenta (el relato visto desde fuera, en dos o tres frases), ## Los símbolos (cada símbolo o escena relevante con su sentido tradicional y el sentido que puede tener para esta persona, como lista breve), ## La emoción del sueño (qué siente el sueño y qué parte de la vida despierta toca), ` +
        (r.previos?.length ? "## El hilo con tus sueños anteriores (solo si hay conexión real), " : "") +
        (e.recurrente ? "## Por qué vuelve (qué pide un sueño que se repite), " : "") +
        (SECCION_CLASICA[idioma] ?? "") +
        `## Lo que puede estar anunciando (dos o tres anuncios concretos que la tradición asocia a sus símbolos, con plazo amplio), ## Lo que te está diciendo (la síntesis: un mensaje claro y una pregunta para llevar al día). Extensión: 700 a 950 palabras.`,
      sistemaExtra:
        "Interpretación de sueños: combina la lectura simbólica clásica (arquetipos junguianos, la tradición de los diccionarios de sueños, la mitología y los cuatro elementos) con el contexto de la persona. Habla de lo que la persona vive, teme o desea y, cuando la tradición le da a un símbolo sentido de anuncio (agua clara, dientes, boda, viaje, dinero, nacimiento), dilo como un anuncio probable y simbólico, nunca literal ni fatal. Nombra los símbolos concretos del relato, no generalidades. Si el sueño incluye violencia, muerte o pérdida, trátalo con calma: en los sueños suelen hablar de cambios y cierres, no de hechos. Si el relato sugiere angustia persistente, pesadillas repetidas o un trauma, sugiere con delicadeza hablar con un profesional de salud mental, sin diagnosticar. No inventes detalles que no estén en el relato." +
        (TRADICION_SUENOS_IDIOMA[idioma] ? `\n${TRADICION_SUENOS_IDIOMA[idioma]}` : ""),
      opciones: { idioma, effort: "medium", maxTokens: 3200 },
    };
  }

  // Compatibilidad
  const a = signoPorId(String(resultado.signoA));
  const b = signoPorId(String(resultado.signoB));
  if (!a || !b) throw new Error("Lectura de compatibilidad incompleta.");
  const nombreA = datoDeUsuario(entrada.nombreA, 80) || "Persona A";
  const nombreB = datoDeUsuario(entrada.nombreB, 80) || "Persona B";
  const planetas = resultado.planetas as { a: PlanetasPersona; b: PlanetasPersona } | undefined;
  const dimensiones = resultado.dimensiones as DimensionCompatibilidad[] | undefined;
  if (planetas && dimensiones?.length) {
    const puntajes = dimensiones.map((d) => `${NOMBRE_DIMENSION[d.clave].nombre} (${NOMBRE_DIMENSION[d.clave].planetas}): ${d.puntaje}/100`).join("; ");
    return {
      usuario:
        `Analiza la compatibilidad astrológica entre ${nombreA} y ${nombreB} con sus planetas personales (calculados con la fecha de nacimiento, sin hora: no hay ascendente ni casas).\n` +
        `${describirPlanetas(nombreA, planetas.a)}.\n${describirPlanetas(nombreB, planetas.b)}.\n` +
        `Afinidad por dimensión (por elementos y modalidades): ${puntajes}. Afinidad general: ${Number(resultado.puntaje)}/100.\n\n` +
        `Estructura: ## Lo que los une (los Soles: quiénes son), ## Cómo se sienten juntos (las Lunas: lo emocional, la casa, la ternura), ## La atracción (Venus de uno con Marte del otro, en los dos sentidos), ## Cómo se hablan (los Mercurios: discusiones, humor, planes), ## Dónde chocan (sé concreta y honesta, con salida), ## Lo que se anuncia (si la relación tiene futuro, de qué tipo y qué etapa viene), ## Consejo para que funcione. ` +
        `Nombra los signos de cada planeta y usa los nombres de los dos. Si una Luna es aproximada, dilo en media frase. Al final, en una frase, menciona que con la hora y el lugar de nacimiento la sinastría completa muestra los aspectos exactos y las casas. Extensión: 800 a 1000 palabras.`,
      sistemaExtra:
        "Compatibilidad por planetas personales: el Sol habla de la esencia y el rumbo; la Luna, de las necesidades emocionales y cómo se cuidan; Venus, de cómo ama y qué le atrae; Marte, de cómo desea, actúa y pelea; Mercurio, de cómo piensa y se comunica. Venus de uno en armonía con Marte del otro es química. Elementos afines (fuego y aire, tierra y agua, o el mismo) fluyen; los que chocan piden esfuerzo, no son condena. Nunca digas que una pareja está condenada ni que es perfecta.",
      opciones: { idioma, effort: "medium", maxTokens: 3400 },
    };
  }
  return {
    usuario:
      `Analiza la compatibilidad astrológica entre ${nombreA} (${a.nombre}, ${a.elemento}, ${a.modalidad}, regente ${a.regente}) y ${nombreB} (${b.nombre}, ${b.elemento}, ${b.modalidad}, regente ${b.regente}). ` +
      `Afinidad calculada por elementos y modalidades: ${Number(resultado.puntaje)}/100.\n\n` +
      `Estructura: ## Lo que los une, ## Dónde chocan, ## En el amor, ## En la amistad y el trabajo, ## Lo que se anuncia (si la relación tiene futuro, de qué tipo y qué etapa viene), ## Consejo para que funcione. Usa los nombres. Extensión: 600 a 750 palabras.`,
    opciones: { idioma, effort: "medium", maxTokens: 2400 },
  };
}

/** Las fotos extra (otros ángulos) de una lectura por foto, ya descargadas. */
async function fotosExtraDe(e: { fotosExtra?: string[] }): Promise<ImagenEntrada[]> {
  return (await Promise.all((e.fotosExtra ?? []).slice(0, 2).map((f) => descargarPalma(f)))).filter((x): x is ImagenEntrada => Boolean(x));
}

/** Nota para el modelo cuando llegan fotos de otros ángulos del mismo objeto. */
function notaAngulos(n: number, objeto: string) {
  return n ? `\n\nAdemás de la foto principal van ${n} foto(s) más de ${objeto} desde otros ángulos o de cerca. Míralas todas: son el mismo objeto. Úsalas para confirmar y precisar las figuras y señales (lo que en una foto se ve borroso en otra puede verse claro), y nombra lo que solo aparece en una de ellas. No describas cada foto por separado: integra lo que ves en un solo recorrido.` : "";
}

async function descargarPalma(ruta: string): Promise<ImagenEntrada | null> {
  if (!ruta) return null;
  const { data, error } = await getSupabaseAdmin().storage.from("palmas").download(ruta);
  if (error || !data) {
    console.error("[quiromancia] no se pudo descargar la foto", ruta, error);
    return null;
  }
  const tipo = data.type === "image/png" ? "image/png" : data.type === "image/webp" ? "image/webp" : "image/jpeg";
  const base64 = Buffer.from(await data.arrayBuffer()).toString("base64");
  return { mediaType: tipo, base64 };
}
