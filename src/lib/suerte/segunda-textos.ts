/**
 * La segunda parte del huevo de Año Nuevo: todo lo que dice Sibila, escrito de antemano. Sin dependencias y sin IA: cada
 * frase que ve la persona está en este archivo.
 *
 * La idea: la primera lectura mira la figura y la segunda mira lo que la acompaña (el barco tiene su faro; la casa, su
 * llave). Es la forma en que lee Arcana: nunca se presenta como parte de la tradición. Valen las mismas reglas del manual
 * (src/lib/conocimiento/suerte.md): nada de limpias, daños, salud, embarazos ni desgracias, y ninguna promesa.
 */
export const FAMILIAS = ["barco", "casa", "union", "burbujas", "camino", "dos_caminos", "corazon", "flor", "montana", "ave", "estrella", "velo", "otra"] as const;
export type Familia = (typeof FAMILIAS)[number];

export const TEMAS = ["amor", "trabajo", "dinero", "casa", "viaje"] as const;
export type Tema = (typeof TEMAS)[number];

export const RESPUESTAS = ["si", "no", "otra"] as const;
export type Respuesta = (typeof RESPUESTAS)[number];

export interface TextoFamilia {
  /** Cómo se nombra la figura de la primera parte: «tu barco». */
  figura: string;
  /** Una frase para esperar el día: abre la curiosidad sin decir cuál es la compañera. */
  espera: string;
  /** La figura que la acompaña, con su artículo. */
  companera: string;
  sigue: string;
  respuestas: Record<Respuesta, string>;
  gesto: string;
}

export const TEXTOS: Record<Familia, TextoFamilia> = {
  barco: {
    figura: "tu barco",
    espera: "Un barco nunca sale solo. Hay algo que lo acompaña desde la orilla.",
    companera: "El faro",
    sigue:
      "La primera vez hablamos de salir. Hoy tu barco trae un faro, que se queda quieto y alumbra. Todo viaje largo necesita uno: una persona, una casa o una costumbre que te recuerde dónde está tu orilla. Antes de mirar lejos, piensa qué es lo que siempre te devuelve a ti. Con eso claro, cualquier rumbo que elijas este año se hace más liviano.",
    respuestas: {
      si: "Entonces el barco ya soltó la cuerda. Anota qué fue lo primero que se movió, aunque parezca pequeño: un mensaje, una conversación, una fecha. Los viajes largos empiezan así, y más adelante te va a gustar recordar el comienzo.",
      no: "Un barco también está de viaje mientras carga. Estas semanas son de puerto: revisar papeles, averiguar precios, preguntarle a quien ya fue. Elige una sola de esas cosas y hazla esta semana. Zarpar viene después.",
      otra: "El agua llevó el barco hacia otro lado, y eso también es navegar. Mira si lo que llegó te acerca a tu faro. Si te acerca, hazle sitio en tus planes. Si te aleja, salúdalo y sigue tu rumbo.",
    },
    gesto: "Escribe en un papel el nombre de tu faro y guárdalo en la billetera. Cuando dudes de una decisión este año, léelo antes de contestar.",
  },
  casa: {
    figura: "tu casa",
    espera: "Toda casa guarda algo pequeño que decide quién entra y cuándo.",
    companera: "La llave",
    sigue:
      "La primera vez miramos las paredes y el techo. Hoy tu casa trae una llave. Una llave sirve para dos cosas: abrir y cerrar. Este año te pregunta a quién le abres la puerta, qué visitas te alegran y qué rincón quieres tener solo para ti. A veces el cambio de casa empieza por dentro, cuando cada cosa encuentra su lugar.",
    respuestas: {
      si: "La llave ya giró. Si es una mudanza, un arreglo o una conversación en familia, hazlo por partes y termina una antes de empezar la otra. Lo que se ordena despacio se queda ordenado.",
      no: "La llave está en tu mano y no hay afán. Empieza por un cajón, uno solo, el que más te pesa al abrirlo. Mover algo pequeño en la casa ayuda a ver qué más quieres mover.",
      otra: "Se abrió una puerta que no esperabas. Antes de cruzarla, mira la casa completa: con quién la compartes, qué necesitan y qué necesitas tú. Una buena conversación en la mesa puede ordenar lo que llegó.",
    },
    gesto: "Cambia de sitio un objeto que quieras y que tenías olvidado. Ponlo donde lo veas al entrar.",
  },
  union: {
    figura: "tus dos figuras",
    espera: "Entre dos figuras siempre hay un espacio, y ahí también hay algo escrito.",
    companera: "El puente",
    sigue:
      "La primera vez miramos a las dos figuras juntas. Hoy se ve lo que hay en medio: un puente. Una unión se sostiene por ahí, por lo que cada quien camina hacia el otro. Puede ser una pareja, una amistad, una sociedad o alguien de tu familia. Este año te pregunta qué paso te toca a ti y cuál le toca a la otra persona, sin que nadie cruce solo.",
    respuestas: {
      si: "Alguien ya dio el primer paso en el puente. Agradece ese paso con palabras, que a veces se nos olvida decirlo. Luego da el tuyo, de un tamaño parecido. Los acuerdos que duran se hacen así, uno y uno.",
      no: "El puente está ahí aunque nadie lo haya cruzado todavía. Puedes acercarte con algo sencillo: una pregunta sincera, un café, un recuerdo compartido. Y si el paso le toca a la otra persona, esperar con calma también es una respuesta.",
      otra: "Se movió un lazo distinto al que pensabas. Míralo con cariño y sin afán de ponerle nombre. Hay uniones que llegan por la puerta de al lado y se entienden con los meses.",
    },
    gesto: "Mándale hoy un mensaje a alguien con quien quieras estar más cerca. Cuéntale algo bueno que recuerdas de los dos.",
  },
  burbujas: {
    figura: "tus burbujas",
    espera: "Las burbujas suben y se van. Falta mirar qué las recoge.",
    companera: "El cántaro",
    sigue:
      "La primera vez miramos las burbujas, que en la tradición hablan de dinero. Hoy traen un cántaro, porque el dinero que entra de a poco necesita dónde quedarse. Un cántaro se llena con paciencia y se cuida de las grietas: el gasto que no miras, la cuenta que aplazas, el favor que se repite. Este año te conviene saber cuánto entra, cuánto sale y cuánto decides guardar tú.",
    respuestas: {
      si: "Ya cayó la primera gota en el cántaro. Aparta una parte hoy mismo, aunque sea chiquita, antes de pensar en qué gastarla. El tamaño importa menos que la costumbre, y la costumbre se hace con la primera.",
      no: "Mientras llega, arregla el cántaro. Escribe tres gastos fijos y mira si alguno ya no te sirve. Eso también es dinero que se queda contigo, y depende solo de ti.",
      otra: "A veces lo que entra llega con otra forma: una oportunidad, un contacto, tiempo libre. Ponle un valor y cuídalo igual que si fueran billetes. También llena el cántaro.",
    },
    gesto: "Busca un frasco, ponle una etiqueta con lo que quieres lograr este año y échale hoy la primera moneda.",
  },
  camino: {
    figura: "tu camino",
    espera: "Un camino de noche pide una cosa más, y tu vaso también la tiene.",
    companera: "El farol",
    sigue:
      "La primera vez vimos que algo cambiaba de rumbo. Hoy tu camino trae un farol. Un farol alumbra unos pocos pasos, y con esos pocos pasos se llega lejos. No tienes que ver el año entero para empezar a andar. Te basta saber qué sigue hoy y qué sigue mañana. Lo demás se va aclarando mientras caminas.",
    respuestas: {
      si: "Ya diste un paso y el camino respondió. Antes de apurar el siguiente, mira qué te ayudó: una hora del día, una persona, una costumbre nueva. Ese es tu farol. Llévalo contigo en lo que viene.",
      no: "El camino sigue ahí, quieto, sin reclamarte nada. Escoge un paso tan pequeño que puedas darlo hoy en diez minutos. Cuando un rumbo cambia, casi siempre empieza por algo que parecía poca cosa.",
      otra: "Apareció una curva. Las curvas dejan ver partes del camino que en línea recta se pierden. Anda un tramo por ahí con curiosidad y fíjate cómo te sientes al final del día. Eso te dirá si quedarte.",
    },
    gesto: "Sal a caminar diez minutos por una calle que no uses nunca. Vuelve con una idea, una sola, y escríbela.",
  },
  dos_caminos: {
    figura: "tus dos caminos",
    espera: "Cuando un vaso muestra dos caminos, hay una figura que ayuda a mirar los dos con calma.",
    companera: "La brújula",
    sigue:
      "La primera vez vimos dos caminos subiendo a la par. Hoy traen una brújula. Una brújula muestra dónde está tu norte, y deja que el camino lo elijas tú. Para usarla, pregúntate qué es lo que no quieres perder en ninguno de los dos. Cuando eso queda claro, uno de los caminos empieza a parecerse más a ti.",
    respuestas: {
      si: "Uno de los caminos ya se adelantó. Dale unas semanas antes de despedirte del otro, para decidir con lo que pasa y no con el susto de escoger. Después, cierra con gratitud el que dejas.",
      no: "Elegir toma tiempo, y el tiempo también está trabajando. Haz una lista corta: qué ganas y qué cuidas en cada camino. Duerme con la lista escrita y mírala mañana. Casi siempre una de las dos se lee con más gusto.",
      otra: "Apareció un tercer camino que no estaba en tu vaso. Míralo con la misma pregunta: qué es lo que no quieres perder. Si también ahí lo conservas, merece que lo escuches.",
    },
    gesto: "Lanza una moneda entre tus dos opciones. Antes de mirarla, fíjate cuál estabas deseando que saliera.",
  },
  corazon: {
    figura: "tu corazón",
    espera: "Un corazón en el agua guarda algo encendido. Ya lo vamos a mirar.",
    companera: "La llama",
    sigue:
      "La primera vez leímos amor cercano. Hoy tu corazón trae una llama. Una llama pide poco: un lugar sin viento y que alguien la mire de vez en cuando. Este año te pregunta quién te calienta los días y a quién se los calientas tú. Y te recuerda algo que solemos dejar de último: una parte de ese calor es para ti.",
    respuestas: {
      si: "La llama creció un poquito. Cuídala con lo de siempre: tiempo, atención y una palabra dulce a tiempo. Lo que se enciende con calma dura más que lo que se enciende de golpe.",
      no: "La llama es pequeña y está viva. Dale una cosa buena al día: una llamada, una comida sin celular, un rato para ti. El cariño de todos los días vale tanto como los grandes anuncios.",
      otra: "El calor llegó por otro lado: una amistad, tu familia, algo que te volvió a entusiasmar. Recíbelo sin compararlo con lo que esperabas. El corazón se alimenta de varias lumbres.",
    },
    gesto: "Enciende una vela unos minutos, siempre a la vista, y piensa en tres personas que te quieren bien. Apágala al terminar y escríbele a una.",
  },
  flor: {
    figura: "tu flor",
    espera: "De una planta vemos lo de arriba. Falta mirar lo que la sostiene.",
    companera: "La raíz",
    sigue:
      "La primera vez miramos lo que florece. Hoy se ve la raíz, que crece callada y hacia abajo. Todo lo que se abre este año viene de algo que sembraste antes: un estudio, una amistad, una costumbre que mantuviste cuando nadie miraba. Tu segunda figura te pide reconocer ese trabajo. Y te pregunta qué quieres seguir regando y qué planta ya cumplió su tiempo.",
    respuestas: {
      si: "Ya asomó un brote. No lo jales para que crezca más rápido. Sigue haciendo lo que lo trajo hasta aquí, con la misma constancia, y cuéntaselo primero a quien te ayudó a sembrarlo.",
      no: "Las raíces trabajan donde no se ven. Que todavía no haya brote no quiere decir que no esté pasando nada. Elige una sola cosa para regar este mes y dale unos minutos cada día.",
      otra: "Brotó algo que no recordabas haber sembrado. Suele pasar con lo que hacemos de corazón. Pregúntate de dónde viene y dale un lugar con luz en tu semana.",
    },
    gesto: "Riega una planta o siembra una semilla en un vaso con tierra. Ponle el nombre de lo que quieres ver crecer.",
  },
  montana: {
    figura: "tu montaña",
    espera: "En toda subida hay un lugar que no se ve desde abajo.",
    companera: "El refugio",
    sigue:
      "La primera vez hablamos de una meta grande a la que se llega por pasos. Hoy tu montaña trae un refugio a media ladera. Quien sube bien sabe parar: toma agua, mira cuánto lleva y decide cómo sigue. Este año te pregunta dónde vas a descansar y con quién. Parar a tiempo es parte de subir.",
    respuestas: {
      si: "Ya subiste un tramo. Date la vuelta un momento y mira desde dónde saliste. Esa vista da fuerza. Después pon la siguiente parada cerca, para llegar con ganas.",
      no: "A veces lo que falta es achicar el primer paso. Parte tu meta en cuatro pedazos y mira solo el primero. Si aun así pesa, pártelo otra vez. Una montaña se sube a la medida de tus piernas.",
      otra: "Se abrió un sendero distinto en la misma montaña. Puede ser más corto o más bonito, y para saberlo hay que andarlo un poco. Date una semana de prueba y luego decides por dónde subir.",
    },
    gesto: "Separa en tu calendario una tarde libre de este mes. Ese es tu refugio: no la cambies por nada que pueda esperar.",
  },
  ave: {
    figura: "tu ave",
    espera: "Lo que vuela siempre tiene a dónde volver. Eso también está en tu vaso.",
    companera: "El nido",
    sigue:
      "La primera vez leímos una noticia que llega de lejos. Hoy tu ave trae un nido. El nido es donde se reciben las noticias: la gente con la que celebras, la mesa donde cuentas lo que pasó. Este año te pregunta qué quieres oír y también qué tienes pendiente por decir. Hay noticias que llegan cuando eres tú quien abre la conversación.",
    respuestas: {
      si: "La noticia ya tocó tu ventana. Compártela con alguien que se alegre contigo de verdad y guarda los detalles para esa persona. Las buenas nuevas crecen cuando tienen con quién contarse.",
      no: "Mientras llega, manda tú la primera noticia. Escribe ese mensaje que llevas días pensando, pregunta por esa respuesta, saluda a quien está lejos. Las aves van y vienen por el mismo cielo.",
      otra: "Llegó una noticia distinta a la que esperabas. Dale un día antes de responder. Lo que en caliente parece una cosa, al otro día suele mostrar un lado más amable o más claro.",
    },
    gesto: "Llama hoy a alguien que viva lejos. Pregúntale por algo bueno que le haya pasado esta semana.",
  },
  estrella: {
    figura: "tu estrella",
    espera: "Una estrella se ve dos veces cuando hay agua cerca.",
    companera: "El lago",
    sigue:
      "La primera vez leímos un deseo que toma forma. Hoy tu estrella trae un lago, y en el lago se ve su reflejo. El deseo está arriba y el reflejo está aquí, en lo que haces un martes cualquiera. Este año te pregunta en qué parte de tus días ya se nota lo que quieres. Si el agua se agita, espera un momento: el reflejo vuelve.",
    respuestas: {
      si: "El reflejo ya se ve en el agua. Mira qué hiciste distinto en estos días y repítelo. Los deseos toman forma por ahí, por lo que se vuelve costumbre.",
      no: "La estrella sigue en su sitio. Acércala con algo de este tamaño: media hora a la semana, siempre el mismo día, para eso que quieres. Ponlo en el calendario como si fuera una cita con alguien que te importa.",
      otra: "Se iluminó otra parte del lago. Fíjate si ese deseo nuevo ya estaba ahí, esperando turno. A veces pedimos una cosa y por dentro queremos otra, y darse cuenta también es un regalo.",
    },
    gesto: "Mira el cielo un minuto antes de dormir. Di tu deseo en una frase que empiece por «estoy haciendo».",
  },
  velo: {
    figura: "tu velo",
    espera: "Un velo se mueve cuando algo lo toca. Falta mirar qué es.",
    companera: "El viento",
    sigue:
      "La primera vez vimos algo suave que todavía se estaba formando. Hoy tu velo trae viento, del que corre las cortinas y deja entrar la mañana. Lo que no se veía claro al empezar el año puede irse aclarando de a poco, sin que tengas que empujar. Tu parte es abrir la ventana: preguntar, escuchar, dejar que te cuenten.",
    respuestas: {
      si: "Ya se corrió un poco la cortina. Mira lo que apareció con ojos nuevos, sin decidir todavía. Cuando algo se aclara por partes, conviene esperar a ver la segunda parte antes de nombrarlo.",
      no: "Hay mañanas con niebla y uno igual prepara el café. Haz lo que sí está claro hoy, lo de siempre, lo que te sostiene. Lo otro se va a mostrar cuando le llegue su viento.",
      otra: "El viento movió algo que no estabas mirando. Tómalo como una pista. Pregúntale a alguien de confianza cómo lo ve desde afuera, que a veces un par de ojos más despeja la niebla.",
    },
    gesto: "Abre una ventana cinco minutos y haz una pregunta que llevas tiempo guardando. Escríbela, aunque todavía no tengas a quién hacérsela.",
  },
  otra: {
    figura: "tu figura",
    espera: "Lo que se formó en tu vaso dejó algo más chiquito al lado.",
    companera: "La semilla",
    sigue:
      "La primera vez miramos la señal más clara de tu vaso. Hoy trae una semilla. Una semilla es pequeña y ya tiene dentro todo lo que va a ser, solo le falta tiempo y un lugar. Este año te pregunta qué idea llevas guardada hace rato y qué lugar le puedes dar. Puede ser un cuaderno, una hora a la semana o una conversación con alguien que te anime.",
    respuestas: {
      si: "La semilla ya se abrió. Protégela un tiempo: cuéntasela a pocas personas, a las que te animan, y dale un rato fijo en tu semana. Al principio todo brote agradece la sombra.",
      no: "Una semilla quieta sigue siendo semilla. Escoge dónde la vas a poner y deja listo el lugar: el cuaderno comprado, la hora apartada, el mensaje escrito. Con el lugar listo, empezar cuesta la mitad.",
      otra: "Se movió una tierra distinta a la que pensabas. Mira si ahí también cabe tu semilla. Muchas ideas buenas terminan creciendo en un sitio que nadie había planeado.",
    },
    gesto: "Escribe tu idea en una frase y ponle la fecha de hoy. Guárdala en un libro que pienses abrir este año.",
  },
};

export const NOMBRE_TEMA: Record<Tema, string> = { amor: "Amor", trabajo: "Trabajo", dinero: "Dinero", casa: "Casa y familia", viaje: "Un viaje" };
/** Dentro de la pregunta: «¿algo se movió en el amor?». */
export const EN_TEMA: Record<Tema, string> = { amor: "en el amor", trabajo: "en tu trabajo", dinero: "con tu dinero", casa: "en tu casa o tu familia", viaje: "con ese viaje" };

export const TEXTO_TEMA: Record<Tema, Record<Respuesta, string>> = {
  amor: {
    si: "Dile a esa persona, o dite a ti, qué te gustó de lo que pasó. Lo que se nombra se puede cuidar.",
    no: "La calma también es parte del amor. Ten un gesto que no espere respuesta, y mira con cariño lo que ya tienes cerca.",
    otra: "Querías mirar el amor y la vida te señaló otra cosa. Atiéndela con calma, que el amor sabe esperar su turno.",
  },
  trabajo: {
    si: "Deja por escrito lo que se movió, con fecha y con nombres. Te va a servir cuando llegue el momento de pedir o de decidir.",
    no: "Pon al día una sola cosa: tu hoja de vida, tu portafolio o ese correo pendiente. Cuando se abra una puerta, te va a encontrar con todo listo.",
    otra: "Mira qué aprendiste con lo que sí se movió. Muchas veces el trabajo que sigue usa algo que practicaste en otro lado.",
  },
  dinero: {
    si: "Antes de gastarlo, decide para qué es. Una parte para hoy, una para lo que debes y una para después.",
    no: "Revisa esta semana una cuenta que lleves tiempo sin mirar. Saber cómo estás ya es un comienzo, y da más calma que adivinar.",
    otra: "Fíjate si eso que se movió te ahorra algo o te abre una entrada nueva. Anótalo, para mirarlo con calma a fin de mes.",
  },
  casa: {
    si: "Cuéntaselo a los tuyos en persona o con tu voz, sin dejarlo en un mensaje corto. En la casa las cosas buenas se celebran entre todos.",
    no: "Propón un plan sencillo para este mes: una comida, una película, un arreglo entre todos. La casa se mueve cuando la gente se junta.",
    otra: "Pregunta en tu casa cómo lo están viviendo los demás. Lo que a ti te movió un poco, a otra persona la pudo mover mucho.",
  },
  viaje: {
    si: "Ponle fecha, aunque sea aproximada. Un viaje con fecha empieza a juntar lo que le falta.",
    no: "Empieza por lo que no cuesta: el mapa, la lista, la charla con quien ya fue. También hay viajes de un día que abren el año.",
    otra: "Quizás el viaje de este momento sea más corto de lo que pensabas. Mira qué lugar cercano llevas años diciendo que vas a conocer.",
  },
};

/** Va debajo de la respuesta «Se movió otra cosa»: no todo lo que se mueve es bueno, y Sibila no lo adorna. */
export const SI_FUE_DIFICIL = "Y si lo que se movió te duele, no tienes que buscarle un mensaje. Cuéntaselo hoy a alguien que te quiera.";

export const PREGUNTA_RESPUESTAS: Record<Respuesta, string> = { si: "Sí, algo se movió", no: "Todavía no", otra: "Se movió otra cosa" };
