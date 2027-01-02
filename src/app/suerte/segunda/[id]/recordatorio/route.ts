import { getLectura } from "@/lib/dal";
import { cuando, figuraDe, zonaActual } from "@/lib/suerte/segunda-servidor";

/** La cita de la segunda parte para el calendario del teléfono: 9:00 de ese día, en la hora de la persona. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await getLectura(id);
  if (!l || !figuraDe(l)) return new Response(null, { status: 404 });
  const dia = cuando(l.creado_en, await zonaActual()).dia.replace(/-/g, "");
  const url = `https://miarcana.com/suerte/segunda/${l.id}?de=calendario`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Arcana//Suerte//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:segunda-${l.id}@miarcana.com`, `DTSTAMP:${dia}T000000Z`, `DTSTART:${dia}T090000`, `DTEND:${dia}T091500`,
    "SUMMARY:Ver qué acompaña a mi figura", "DESCRIPTION:La segunda parte de mi vaso de Año Nuevo\\, en Arcana", `URL:${url}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Ver qué acompaña a mi figura", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="segunda-parte.ics"', "Cache-Control": "private, no-store" } });
}
