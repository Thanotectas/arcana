import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generarTexto } from "@/lib/ia";
import { marcaError } from "@/lib/lecturas/marcas";
import { memoriaDeLaPersona } from "@/lib/lecturas/memoria";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";
import { diccionario } from "@/lib/i18n/diccionarios";
import { creditosVisibles } from "@/lib/plataforma";
import { datoDeUsuario } from "@/lib/seguridad";
import {
  ESPERA_ENTRE_MENSAJES_MS,
  GRACIA_MS,
  LARGO_MENSAJE,
  MAXIMO_MENSAJES,
  cartasMostradas,
  contextoConsulta,
  sistemaConsulta,
  productosConsulta,
  resumenCliente,
  type CartaConsulta,
} from "@/lib/consulta";

export const maxDuration = 90;

/**
 * Un mensaje de la persona en su consulta con Sibila. Solo mientras corre el
 * tiempo pagado; la respuesta se transmite mientras se escribe y queda guardada.
 * Con `inicio: true` y la consulta vacía, Sibila abre la conversación.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });

  let mensaje = "";
  let inicio = false;
  try {
    const cuerpo = (await request.json()) as { mensaje?: string; inicio?: boolean };
    mensaje = String(cuerpo.mensaje ?? "").trim().slice(0, LARGO_MENSAJE);
    inicio = cuerpo.inicio === true;
  } catch {
    /* sin cuerpo */
  }
  if (!inicio && mensaje.length < 1) return Response.json({ error: "mensaje_vacio" }, { status: 400 });

  const [{ data: consulta }, { data: previos }, { data: perfil }, { data: lecturas }, { data: haComprado }, compras] = await Promise.all([
    supabase.from("consultas").select("id, idioma, vence_en, cartas").eq("id", id).maybeSingle(),
    supabase.from("consultas_mensajes").select("rol, texto, creado_en").eq("consulta_id", id).order("creado_en", { ascending: true }).limit(200),
    supabase
      .from("perfiles")
      .select("nombre, fecha_nacimiento, hora_nacimiento, lugar_nacimiento, creditos, ilimitado, circulo_hasta, pais")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("lecturas").select("tipo").eq("usuario_id", user.id).eq("estado", "lista").order("creado_en", { ascending: false }).limit(60),
    supabase.rpc("ha_comprado"),
    creditosVisibles(),
  ]);
  if (!consulta) return Response.json({ error: "no_encontrada" }, { status: 404 });
  const restanteMs = new Date(consulta.vence_en).getTime() - Date.now();
  if (restanteMs < -GRACIA_MS) return Response.json({ error: "tiempo_agotado" }, { status: 402 });

  const historial = previos ?? [];
  // Sibila abre la consulta una sola vez, antes del primer mensaje de la persona.
  if (inicio && historial.length > 0) return Response.json({ error: "ya_iniciada" }, { status: 409 });
  const deLaPersona = historial.filter((m) => m.rol === "persona");
  if (deLaPersona.length >= MAXIMO_MENSAJES) return Response.json({ error: "limite_mensajes" }, { status: 429 });
  const ultimo = deLaPersona.at(-1);
  if (ultimo && Date.now() - new Date(ultimo.creado_en).getTime() < ESPERA_ENTRE_MENSAJES_MS) {
    return Response.json({ error: "muy_rapido" }, { status: 429 });
  }

  const admin = getSupabaseAdmin();
  if (!inicio) {
    const { error: errorGuardar } = await admin.from("consultas_mensajes").insert({ consulta_id: id, usuario_id: user.id, rol: "persona", texto: mensaje });
    if (errorGuardar) return Response.json({ error: "guardar" }, { status: 500 });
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
  const enviar = (texto: string) => {
    if (!abierto) return;
    try {
      controlador.enqueue(codificador.encode(texto));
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
      const idiomaPagina = esIdioma(consulta.idioma) ? consulta.idioma : IDIOMA_PREDETERMINADO;
      const cartas = (Array.isArray(consulta.cartas) ? consulta.cartas : []) as unknown as CartaConsulta[];
      const usadas = cartasMostradas(historial.filter((m) => m.rol === "sibila").map((m) => m.texto));
      const memoria = await memoriaDeLaPersona(supabase, user.id, { maximo: 2 }).catch(() => "");
      const enCirculo = Boolean(perfil?.ilimitado || (perfil?.circulo_hasta && new Date(perfil.circulo_hasta).getTime() > Date.now()));
      const sistema = sistemaConsulta(idiomaPagina, productosConsulta(diccionario(idiomaPagina), idiomaPagina, compras));
      const contexto = contextoConsulta({
        persona: perfil ?? null,
        cartas,
        usadas,
        minutosRestantes: Math.max(0, Math.ceil(restanteMs / 60_000)),
        memoria,
        cliente: resumenCliente({
          tipos: (lecturas ?? []).map((l) => l.tipo),
          creditos: perfil?.ilimitado ? 999 : perfil?.creditos ?? 0,
          enCirculo,
          haComprado: Boolean(haComprado),
          pais: perfil?.pais ?? null,
        }),
      });
      // Las últimas 30 intervenciones bastan para que recuerde la conversación sin crecer sin fin.
      const conversacion = historial
        .slice(-30)
        .map((m) => (m.rol === "persona" ? `Persona: ${datoDeUsuario(m.texto, LARGO_MENSAJE)}` : `Sibila: ${m.texto}`))
        .join("\n\n");
      const usuario = `${contexto}\n\n` + (inicio
        ? "Es tu primer mensaje: la persona acaba de abrir la consulta y todavía no ha escrito. Escribe tu mensaje de bienvenida como Sibila, solo el mensaje de chat."
        : (conversacion ? `Conversación hasta ahora:\n${conversacion}\n\n` : "Es el primer mensaje de la persona en la consulta.\n\n") +
          `Nuevo mensaje de la persona: ${datoDeUsuario(mensaje, LARGO_MENSAJE)}\n\nResponde como Sibila, solo con tu mensaje de chat.`);
      const texto = await generarTexto(usuario, sistema, { idioma: inicio ? idiomaPagina : "auto", effort: "low", maxTokens: 700, cachear: true, funcion: inicio ? "consulta-inicio" : "consulta" }, enviar);
      await admin.from("consultas_mensajes").insert({ consulta_id: id, usuario_id: user.id, rol: "sibila", texto: texto.trim() });
    } catch (e) {
      console.error("[consulta] fallo al responder", id, e instanceof Error ? e.message : e);
      enviar(marcaError("generico"));
    } finally {
      cerrar();
    }
  })();
  after(() => trabajo);

  return new Response(flujo, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
