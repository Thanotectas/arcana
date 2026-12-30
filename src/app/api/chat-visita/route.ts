import { after } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generarTexto } from "@/lib/ia";
import { getIdioma } from "@/lib/i18n/servidor";
import { marcaError } from "@/lib/lecturas/marcas";
import { datoDeUsuario } from "@/lib/seguridad";
import { CHAT_VISITAS, huellaDe, ipDe, sistemaVisitas, usoDeHoy } from "@/lib/chat-visitas";
import { pistaApertura } from "@/lib/sibila/enganche";
import { pistaCifra } from "@/lib/redes/venta-chat";
import { RESPUESTA_CUIDADO, senalDePeligro } from "@/lib/sibila/cuidado";
import { revisarCuidado, textoCuidado } from "@/lib/sibila/cuidado-aviso";
import { sitio } from "@/lib/correo";

export const maxDuration = 60;

interface Turno {
  rol: "persona" | "asistente";
  contenido: string;
}

/** Cuántos mensajes le quedan hoy a este visitante. */
export async function GET(request: Request) {
  const admin = getSupabaseAdmin();
  const { persona } = await usoDeHoy(admin, huellaDe(ipDe(request))).catch(() => ({ persona: 0 }));
  return Response.json({ restantes: Math.max(0, CHAT_VISITAS.porPersonaDia - persona), tope: CHAT_VISITAS.porPersonaDia });
}

/**
 * Mensaje de un visitante: revisa los topes, guarda la pregunta y transmite
 * la respuesta de Sibila mientras se escribe. El historial viene del
 * navegador (no hay cuenta) y entra solo como contexto, marcado como dato.
 */
export async function POST(request: Request) {
  // Con sesión se usa el chat de la cuenta (/api/asistente).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) return Response.json({ error: "con_sesion" }, { status: 409 });

  let texto = "";
  let historial: Turno[] = [];
  try {
    const cuerpo = (await request.json()) as { texto?: unknown; historial?: unknown };
    texto = String(cuerpo.texto ?? "").trim().slice(0, CHAT_VISITAS.largo);
    if (Array.isArray(cuerpo.historial)) {
      historial = cuerpo.historial
        .filter((m): m is Turno => Boolean(m) && typeof m === "object" && (m.rol === "persona" || m.rol === "asistente") && typeof m.contenido === "string")
        .slice(-CHAT_VISITAS.historial)
        .map((m) => ({ rol: m.rol, contenido: m.contenido.slice(0, 800) }));
    }
  } catch {
    /* sin cuerpo */
  }
  if (texto.length < 2) return Response.json({ error: "vacio" }, { status: 400 });

  const admin = getSupabaseAdmin();
  const huella = huellaDe(ipDe(request));
  const uso = await usoDeHoy(admin, huella);
  const idioma = await getIdioma();
  // Alguien puede estar en peligro: sale el aviso, el tope de la persona no la corta y Sibila solo la acompaña. Este chat
  // no pide cuenta: pasado cuatro veces el tope ya no se usa la IA ni salen más avisos, pero nunca se queda sin respuesta.
  const suyos = historial.filter((m) => m.rol === "persona").map((m) => m.contenido);
  const abuso = uso.persona >= CHAT_VISITAS.porPersonaDia * 4 || uso.total >= CHAT_VISITAS.totalDia * 2;
  if (abuso && [...suyos, texto].some((t) => senalDePeligro(t))) return new Response(RESPUESTA_CUIDADO[idioma], { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  const datosAviso = { texto, anteriores: suyos, canal: "el chat de la página", quien: "visitante sin cuenta", donde: "no hay cómo escribirle: solo se puede leer en la tabla chat_visitas", url: `${sitio()}/admin` };
  const cuidado = !abuso && await revisarCuidado(datosAviso);
  if (!cuidado && uso.persona >= CHAT_VISITAS.porPersonaDia) return Response.json({ error: "limite_persona" }, { status: 429 });
  if (!cuidado && uso.total >= CHAT_VISITAS.totalDia) return Response.json({ error: "limite_total" }, { status: 429 });

  const { data: fila, error } = await admin.from("chat_visitas").insert({ huella, idioma, pregunta: texto }).select("id").single();
  if (error || !fila) {
    console.error("[chat visita] no se pudo guardar:", error?.message);
    return Response.json({ error: "guardar" }, { status: 500 });
  }

  const codificador = new TextEncoder();
  let controlador!: ReadableStreamDefaultController<Uint8Array>;
  let abierto = true;
  const flujo = new ReadableStream<Uint8Array>({
    start(c) {
      controlador = c;
    },
    cancel() {
      abierto = false;
    },
  });
  const enviar = (s: string) => {
    if (!abierto) return;
    try {
      controlador.enqueue(codificador.encode(s));
    } catch {
      abierto = false;
    }
  };
  const cerrar = () => {
    if (!abierto) return;
    abierto = false;
    try {
      controlador.close();
    } catch {}
  };

  const trabajo = (async () => {
    try {
      const contexto = historial.map((m) => (m.rol === "persona" ? `Persona: ${datoDeUsuario(m.contenido, 600)}` : `Tú: ${datoDeUsuario(m.contenido, 800)}`)).join("\n\n");
      const usuario = (contexto ? `Conversación reciente:\n${contexto}\n\n` : "") + `Mensaje nuevo de la persona: ${datoDeUsuario(texto, CHAT_VISITAS.largo)}\n\nResponde solo a este mensaje.${cuidado ? "" : `\n${pistaCifra(texto, suyos) || pistaApertura()}`}`;
      const respuesta = cuidado
        ? await textoCuidado({ entrada: usuario, mensaje: texto, suyos, dichas: historial.filter((m) => m.rol === "asistente").map((m) => m.contenido).reverse(), idioma, funcion: "chat de visitas · cuidado" }, datosAviso)
        : await generarTexto(usuario, await sistemaVisitas(request.headers.get("x-vercel-ip-country"), idioma), { idioma, effort: "low", maxTokens: 500, nivel: "economico", cachear: true, funcion: "chat de visitas" }, enviar);
      if (cuidado) enviar(respuesta);
      await admin.from("chat_visitas").update({ respuesta, estado: "lista" }).eq("id", fila.id);
    } catch (e) {
      console.error("[chat visita] fallo:", e instanceof Error ? e.message : e);
      await admin.from("chat_visitas").update({ estado: "error" }).eq("id", fila.id);
      enviar(marcaError("generico"));
    } finally {
      cerrar();
    }
  })();
  after(() => trabajo);

  return new Response(flujo, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
