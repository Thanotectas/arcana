import { SUERTE } from "@/lib/suerte/oferta";

/** Recordatorio para el calendario del teléfono: 1 de enero, 9:00 en la hora de la persona (sin zona: hora local). */
export function GET() {
  const dia = SUERTE.dia.replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Arcana//Suerte//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:suerte-${SUERTE.anio}@miarcana.com`, `DTSTAMP:${dia}T000000Z`, `DTSTART:${dia}T090000`, `DTEND:${dia}T091500`,
    "SUMMARY:Mirar mi huevo de Año Nuevo", "DESCRIPTION:Toma la foto del vaso y súbela en miarcana.com/suerte", "URL:https://miarcana.com/suerte",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Mirar mi huevo de Año Nuevo", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="huevo-de-anio-nuevo.ics"', "Cache-Control": "public, max-age=3600" } });
}
