import { cronAutorizado } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getMensajeDeHoy } from "@/lib/diario";
import { circuloActivo, type Perfil } from "@/lib/dal";
import { idiomaDe } from "@/lib/aviso-diario";

// Escribe varios mensajes con el modelo: puede tardar minutos.
export const maxDuration = 300;

const CONCURRENCIA = 3;
const MAXIMO_MENSAJES = 60;

/**
 * Cron diario (lo llama /api/cron/manana): pregenera "Tu cielo hoy" para el Círculo. Los avisos push los manda
 * /api/cron/aviso-diario a las 8 de la mañana en la hora local de cada persona. Vercel manda
 * `Authorization: Bearer CRON_SECRET`.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;

  const admin = getSupabaseAdmin();
  const { data: filas, error } = await admin
    .from("perfiles")
    .select("*")
    .not("fecha_nacimiento", "is", null)
    .not("latitud", "is", null)
    .not("zona_horaria", "is", null)
    .limit(1000);
  if (error) return Response.json({ error: "perfiles", detalle: error.message }, { status: 500 });
  const perfiles = (filas ?? []) as Perfil[];
  const miembros = perfiles.filter((p) => circuloActivo(p)).slice(0, MAXIMO_MENSAJES);

  // 1. Mensajes del Círculo (los ya escritos hoy vuelven de la caché).
  const mensajes = new Map<string, string>();
  let escritos = 0;
  let fallidos = 0;
  const cola = [...miembros];
  await Promise.all(
    Array.from({ length: CONCURRENCIA }, async () => {
      for (let p = cola.shift(); p; p = cola.shift()) {
        try {
          const m = await getMensajeDeHoy(p, idiomaDe(p), admin);
          if (m?.contenido) {
            mensajes.set(p.id, m.contenido);
            if (m.recien) escritos++;
          }
        } catch (e) {
          fallidos++;
          console.error("[cron diario] mensaje fallido", p.id, e instanceof Error ? e.message : e);
        }
      }
    }),
  );

  return Response.json({ perfiles: perfiles.length, miembros: miembros.length, escritos, fallidos });
}
