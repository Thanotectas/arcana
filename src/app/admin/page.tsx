import type { Metadata } from "next";
import Link from "next/link";
import { Megaphone, Mail, BarChart3, MessageCircle, HandCoins, Radio, Send, Gift, Share2, Filter, Smartphone, Gamepad2, MessageSquareHeart, Mic, MessagesSquare, Cpu, Music2, CalendarClock, Globe2, Video, HeartHandshake } from "lucide-react";
import { requerirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

const HERRAMIENTAS = [
  { href: "/admin/promo-diciembre", icono: Mail, titulo: "📩 Promoción de diciembre (−20 %)", texto: "Correo a las cuentas creadas antes del 1 de diciembre: −20 % en todos los paquetes hasta el 31. Prueba y envío con un botón." },
  { href: "/admin/promo-extendida", icono: Mail, titulo: "📩 Black Friday extendido (hoy)", texto: "Correo a todas las cuentas: +2 créditos con BLACK2 hasta la medianoche de Colombia. Prueba y envío con un botón." },
  { href: "/admin/resumen", icono: BarChart3, titulo: "Estado del negocio", texto: "Registros, ventas, lecturas, correos y redes de la última semana. Llega por correo cada lunes a las 7:00." },
  { href: "/admin/ia", icono: Cpu, titulo: "Gasto de IA", texto: "Cuánto cuesta Claude por función y por modelo: hoy, los últimos 7 y 30 días, y qué llamada sale más cara." },
  { href: "/admin/juego", icono: Gamepad2, titulo: "El Camino del Loco", texto: "Jugadores por día, cuántos vuelven, cuántos crean cuenta y cuántos compran lecturas después de jugar." },
  { href: "/admin/comunidad", icono: MessagesSquare, titulo: "Comunidad", texto: "Moderar la comunidad de miarcana.com/comunidad: mensajes en revisión, reportados y los últimos publicados." },
  { href: "/admin/opiniones", icono: MessageSquareHeart, titulo: "Opiniones de la app", texto: "Lo que escriben con el botón «Tu opinión» (probadores de Google Play): qué arreglar en cada versión." },
  { href: "/admin/app", icono: Smartphone, titulo: "App instalada", texto: "Cuántas personas instalaron Arcana y la abren desde el ícono, por sistema y por día, y cuántas juegan." },
  { href: "/admin/embudo", icono: Filter, titulo: "Embudo", texto: "De la visita al pago: qué parte de la gente llega a cada paso, por origen y por país, en 7, 30 o 90 días." },
  { href: "/admin/redes", icono: Megaphone, titulo: "Agente de redes", texto: "Borradores semanales de Sibila para Instagram y Facebook: aprobar, editar, publicar." },
  { href: "/admin/oferta-suelta", icono: HandCoins, titulo: "Lectura suelta a US$1,49 (prueba)", texto: "Enciende o apaga la oferta de una sola lectura para la primera compra y mira cuántas personas la ven, la tocan y la pagan." },
  { href: "/admin/boda", icono: HeartHandshake, titulo: "Matrimonio en la India (prueba)", texto: "Enciende o apaga los 36 gunas sin cuenta y «¿Cuándo me caso?» en cada idioma, y mira cuántas personas los usan, los comparten y pagan." },
  { href: "/admin/pagos-pais", icono: Globe2, titulo: "Pagos por país", texto: "De cada país: cuántos ven los paquetes, tocan comprar, abren el pago y pagan, y con qué medio puede pagar hoy." },
  { href: "/admin/programados", icono: CalendarClock, titulo: "Videos programados", texto: "Sube una vez los videos de la semana y la app los publica sola en Instagram y Facebook de cada idioma, a su hora." },
  { href: "/admin/tiktok", icono: Music2, titulo: "Respuestas para TikTok", texto: "Pega los comentarios de un video y Sibila calcula cada respuesta (nombre, fecha, inicial, pareja) lista para copiar." },
  { href: "/admin/venta-chat", icono: MessagesSquare, titulo: "Venta en el chat (prueba)", texto: "Enciende o apaga la oferta que Sibila hace en los mensajes de Instagram y Facebook, y mira cuántas personas la reciben, la abren y compran, por mercado." },
  { href: "/admin/hub", icono: Share2, titulo: "Hub de redes", texto: "miarcana.com/redes: clics hacia cada canal por origen, seguidores de cada red y enlaces con QR para cada sitio." },
  { href: "/admin/embajadores", icono: HandCoins, titulo: "Embajadores", texto: "Retiros de comisiones por pagar y quién trae más ventas con su enlace." },
  { href: "/admin/videollamada", icono: Video, titulo: "Videollamada (prueba)", texto: "Prueba la videollamada con Sibila: un avatar de LiveAvatar con su voz y su agente de ElevenLabs, sesiones de 2 minutos." },
  { href: "/admin/voz", icono: Mic, titulo: "Voz de Sibila", texto: "Pega el guion de un video en español, elige los idiomas y descarga la voz de Sibila en cada uno (traducida y narrada con ElevenLabs)." },
  { href: "/admin/en-vivo", icono: Radio, titulo: "Sibila en vivo", texto: "Directos de YouTube: Sibila lee tarot, aura, numerología, horóscopo, tazas y manos en voz alta." },
  { href: "/admin/telegram", icono: Send, titulo: "Telegram", texto: "El bot de Sibila: responde dudas, manda la carta del día y la envía cada mañana a quien escribió /diaria." },
  { href: "/admin/whatsapp", icono: MessageCircle, titulo: "Atención", texto: "Preguntas de visitantes en el chat de la página (y el historial de WhatsApp, desactivado por Meta)." },
  { href: "/admin/regalo", icono: Gift, titulo: "Regalo del vaso", texto: "Correo «tu vaso tiene algo que decirte»: una lectura del vaso de regalo para quien se quedó sin créditos." },
  { href: "/admin/probadores", icono: Mail, titulo: "Correo a probadores", texto: "Agradecimiento a quienes prueban Arcana en Google Play, con sus créditos." },
];

/** Índice de las herramientas de administración. */
export default async function PaginaAdmin() {
  await requerirAdmin();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Herramientas</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {HERRAMIENTAS.map((h) => (
          <Link key={h.href} href={h.href} className="tarjeta block p-5 transition hover:border-violeta">
            <h.icono className="h-6 w-6 text-oro" aria-hidden />
            <h2 className="mt-3 font-display text-2xl font-semibold">{h.titulo}</h2>
            <p className="mt-1 text-sm text-texto-suave">{h.texto}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
