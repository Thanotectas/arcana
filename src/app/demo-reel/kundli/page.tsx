// Solo para grabar el reel (no se sube): el Kundli tal como lo ve el cliente, sin cuenta.
import { PortadaProducto } from "@/components/PortadaProducto";
import { Markdown } from "@/components/Markdown";
import { VistaKundli } from "@/components/vistas/VistaKundli";
import { calcularKundli } from "@/lib/vedica/calculo";
import { textosVedica } from "@/lib/vedica/textos";
import { getIdioma } from "@/lib/i18n/servidor";
import { plantilla } from "@/lib/i18n/formato";

const TEXTO = `## आपकी कुंडली का सार
प्रिया, आपका लग्न **सिंह** है और चंद्रमा **धनु** राशि में मूल नक्षत्र में है। सूर्य जैसा तेज़ और गुरु जैसी खोज, दोनों आपके स्वभाव में हैं: आप जहाँ जाती हैं, रोशनी ले जाती हैं।

## अभी चल रही दशा
आप चंद्र की महादशा और राहु की अंतर्दशा में हैं: भावनाओं, परिवार और अचानक आने वाले बदलावों का समय। मन को शांत रखिए: जनवरी 2027 तक धैर्य से बोया गया हर बीज फल देगा।

## सिबिला की सलाह
अपनी अंतरात्मा की आवाज़ पर भरोसा रखिए। सोमवार को सफ़ेद पहनिए और किसी ज़रूरतमंद की मदद कीजिए।`;

export default async function DemoKundli({ searchParams }: { searchParams: Promise<{ paso?: string }> }) {
  const { paso } = await searchParams;
  const idioma = await getIdioma();
  const k = textosVedica(idioma).kundli;
  const datos = { nombre: "प्रिया", fecha: "1994-08-17", hora: "06:40", horaDesconocida: false, lugar: "जयपुर, राजस्थान, भारत", latitud: 26.9196, longitud: 75.7878, zonaHoraria: "Asia/Kolkata" };
  if (paso === "resultado") {
    const r = calcularKundli(datos);
    return (
      <div className="mx-auto max-w-2xl space-y-8">
        <h1 className="font-display text-3xl font-semibold">{plantilla(k.tituloLectura, { nombre: datos.nombre })}</h1>
        <VistaKundli entrada={datos as unknown as Record<string, unknown>} resultado={r as unknown as Record<string, unknown>} idioma={idioma} />
        <section className="tarjeta p-6"><Markdown texto={TEXTO} /></section>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PortadaProducto clave="kundli" />
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{k.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{k.titulo}</h1>
        <p className="mt-2 text-texto-suave">{k.intro}</p>
      </div>
      <div className="tarjeta space-y-4 p-6">
        <div><label className="etiqueta" htmlFor="nombre">{k.nombre}</label><input id="nombre" className="campo" defaultValue={paso === "lleno" ? datos.nombre : ""} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="etiqueta" htmlFor="fecha">{k.fecha}</label><input id="fecha" type="date" className="campo" defaultValue={paso === "lleno" ? datos.fecha : ""} /></div>
          <div><label className="etiqueta" htmlFor="hora">जन्म समय</label><input id="hora" type="time" className="campo" defaultValue={paso === "lleno" ? datos.hora : ""} /></div>
        </div>
        <div><label className="etiqueta" htmlFor="lugar">जन्म स्थान</label><input id="lugar" className="campo" defaultValue={paso === "lleno" ? datos.lugar : ""} /></div>
        <p className="text-xs text-texto-suave">{k.nota}</p>
        <button className="boton boton-primario w-full">{plantilla(k.calcular, { n: 5 })}</button>
      </div>
    </div>
  );
}
