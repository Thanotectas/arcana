import { getUsuarioOpcional } from "@/lib/dal";
import { esAdmin } from "@/lib/admin";
import { getIdioma } from "@/lib/i18n/servidor";
import { AVATARES_PRUEBA, iniciarVideollamada, pararVideollamada } from "@/lib/liveavatar";
import { barajarConsulta, cartaParaVoz, momentoPersona } from "@/lib/consulta";

export const maxDuration = 30;

/** Duración de la prueba: la cuenta gratis de LiveAvatar permite sesiones de 2 minutos. */
const SEGUNDOS_PRUEBA = 120;

async function soloAdmin() {
  const usuario = await getUsuarioOpcional().catch(() => null);
  return usuario && esAdmin(usuario.email) ? usuario : null;
}

/** Abre una videollamada de prueba con Sibila (solo administración). */
export async function POST(request: Request) {
  const usuario = await soloAdmin();
  if (!usuario) return Response.json({ error: "no_autorizado" }, { status: 404 });
  const cuerpo = (await request.json().catch(() => ({}))) as { avatar?: string };
  const avatar = AVATARES_PRUEBA.find((a) => a.id === cuerpo.avatar) ?? AVATARES_PRUEBA[0];
  const idioma = await getIdioma();
  const cartas = barajarConsulta().map((c) => cartaParaVoz(c, idioma));
  const momento = momentoPersona(request.headers.get("x-vercel-ip-timezone"));
  try {
    const sesion = await iniciarVideollamada({
      avatarId: avatar.id,
      segundos: SEGUNDOS_PRUEBA,
      variables: {
        nombre: "-",
        minutos: "2",
        contexto: `Es una videollamada de PRUEBA de 2 minutos con el equipo de Arcana. ${momento}`.trim(),
        saludo: "Hola, soy Sibila. Qué gusto verte. Cuéntame, ¿qué te trae hoy?",
      },
    });
    return Response.json({ ...sesion, avatar: avatar.nombre, cartas });
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : String(e);
    console.error("[videollamada] no se pudo abrir", mensaje);
    return Response.json({ error: "no_disponible", detalle: mensaje.slice(0, 300) }, { status: 502 });
  }
}

/** Cierra la sesión de LiveAvatar (para no gastar créditos de más). */
export async function DELETE(request: Request) {
  if (!(await soloAdmin())) return Response.json({ error: "no_autorizado" }, { status: 404 });
  const { sesion } = (await request.json().catch(() => ({}))) as { sesion?: string };
  if (sesion) await pararVideollamada(sesion);
  return Response.json({ ok: true });
}
