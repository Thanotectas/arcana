import { datoDeUsuario } from "../seguridad";

/**
 * Lecturas por foto que se suman al chocolate y al tabaco: la borra del café
 * y la limpia con huevo. La foto va al bucket privado 'palmas'.
 */
export interface EntradaFoto {
  foto: string;
  /** Café: fotos opcionales de los lados de la taza y del plato (así se lee en Turquía). */
  fotosExtra?: string[];
  pregunta: string;
  idioma?: string;
  /** Huevo: la clara de Año Nuevo (31 de diciembre a medianoche, al sereno toda la noche) en vez de una limpia. */
  anioNuevo?: boolean;
}

export function resumenCafe(e: EntradaFoto) {
  const lineas = ["Foto adjunta: el interior de una taza de café ya bebido (café turco o de olla, sin filtrar), con la borra escurrida por las paredes después de voltear la taza sobre el plato."];
  const pregunta = datoDeUsuario(e.pregunta, 300);
  if (pregunta) lineas.push(`Lo que la persona quiere saber: ${pregunta}`);
  return lineas.join("\n");
}

export const TRADICION_CAFE =
  "Lectura de la borra del café (tasseografía; tradición turca, griega y árabe que llegó a Latinoamérica con los inmigrantes del Levante y se practica en Argentina, Chile, México y el Caribe). Se bebe el café sin filtrar pensando en la pregunta, se gira la taza tres veces, se voltea sobre el plato y se deja enfriar. " +
  "Mapa de la taza: el borde es lo próximo (días o semanas), el centro lo de los próximos meses y el fondo lo profundo o lejano; el lado del asa es la persona, su casa y su gente, el lado opuesto lo que viene de fuera; las figuras que suben hacia el borde se acercan, las que bajan se alejan. " +
  "Figuras clásicas: ave = noticias; pez = dinero y suerte; camino o líneas largas = viaje; serpiente = un cambio de piel, sabiduría que se gana; anillo o círculo = compromiso o un ciclo que se cierra; corazón = amor; árbol = crecimiento; montaña = obstáculo que se supera; ojo = claridad, algo que se verá con nitidez; letras = iniciales; puntos pequeños = dinero que llega en partes. Zonas limpias y blancas = caminos abiertos; borra muy espesa = cargas o preocupaciones. " +
  "Describe con honestidad lo que sí se distingue; si la foto no deja ver bien, dilo y no inventes. Voz de la vecina que lee el café en la sobremesa: cálida, pícara, sin fatalismos.";

export function resumenHuevo(e: EntradaFoto) {
  if (e.anioNuevo) {
    const l = ["Foto adjunta: un vaso de agua con la clara de un huevo que se echó a la medianoche del 31 de diciembre y se dejó al sereno toda la noche (en la ventana o el patio); la foto es de la mañana del 1 de enero. La clara formó figuras en el agua."];
    const p = datoDeUsuario(e.pregunta, 300);
    if (p) l.push(`Lo que la persona quiere saber de su año: ${p}`);
    return l.join("\n");
  }
  const lineas = ["Foto adjunta: un vaso de agua con un huevo crudo recién roto dentro, después de una limpia (el huevo se pasó por el cuerpo antes de romperlo)."];
  const pregunta = datoDeUsuario(e.pregunta, 300);
  if (pregunta) lineas.push(`Lo que la persona quiere saber o siente: ${pregunta}`);
  return lineas.join("\n");
}

export const TRADICION_HUEVO =
  "Limpia con huevo (tradición curandera popular de México, Centroamérica, Colombia, Perú y el Caribe): se pasa un huevo crudo por el cuerpo de la cabeza a los pies con una oración o intención, se rompe en un vaso de agua y se lee lo que dibuja. " +
  "Señales: yema entera en el fondo y agua clara = energía limpia, nada que temer; burbujas pequeñas alrededor = cansancio o cargas que se soltaron; hilos o 'velas' de clara que suben = mucha tensión acumulada que se soltó; clara turbia o espumosa = agotamiento, preocupaciones; puntitos o manchas = pequeñas cargas que se fueron; yema que sube o flota = la energía pide descanso; figuras (ojos, caras, picos, telarañas) se leen como símbolos, no como amenazas. " +
  "Reglas: nunca asustes ni hables de brujería, daños o 'trabajos', nunca recomiendes pagar a nadie por limpiezas; la limpia ya hizo su trabajo y lo que queda en el vaso es lo que se fue. Si la persona menciona síntomas físicos o un malestar que no pasa, recuérdale con cariño consultar a un médico. Termina con cómo desechar el agua (por el inodoro o la tierra, lejos de la casa) y un gesto sencillo de protección. Describe con honestidad lo que se ve en la foto; si no se distingue, dilo.";

export const TRADICION_HUEVO_ANIO =
  "La clara de Año Nuevo (tradición popular de Colombia, Venezuela, México, Centroamérica, el Caribe y España): a la medianoche del 31 de diciembre se echa la clara de un huevo en un vaso de agua, se deja al sereno toda la noche y en la mañana del 1 de enero se miran las figuras que formó: dicen cómo viene el año. " +
  "Figuras tradicionales: barco, avión o caminos = viajes; casa o edificio = hogar nuevo, estabilidad, una mudanza; torre, campanario o velo = compromiso o una unión; flores o ramas = alegría, amor y algo que florece; árbol = crecimiento y familia; escalera o columnas que suben = ascenso en el trabajo, metas que se alcanzan; burbujas pequeñas = dinero que llega en partes; hilos largos y finos = noticias o contactos que vienen de lejos; agua clara y figuras limpias = un año sereno; formas confusas o espuma = un año que pide paciencia y orden al principio. " +
  "Reglas: nunca anuncies desgracias, muertes ni enfermedades aunque se vea algo parecido a una cruz o un ataúd: léelo como un cierre, algo que se transforma o se deja atrás. Es una tradición para mirar el año con ilusión, no una certeza: habla de tendencias y de lo que la persona puede hacer. Describe con honestidad lo que se ve en la foto; si no se distingue, dilo. Voz cálida y alegre, de fiesta de fin de año.";
