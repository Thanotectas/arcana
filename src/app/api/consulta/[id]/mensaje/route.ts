import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generarTexto, type ImagenEntrada } from "@/lib/ia";
import { manualJyotish, manualPara } from "@/lib/conocimiento";
import { memoriaConsultas } from "@/lib/consulta-memoria";
import { marcaError } from "@/lib/lecturas/marcas";
import { memoriaDeLaPersona } from "@/lib/lecturas/memoria";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";
import { diccionario } from "@/lib/i18n/diccionarios";
import { creditosVisibles } from "@/lib/plataforma";
import { datoDeUsuario } from "@/lib/seguridad";
import { normalizarMarcas } from "@/lib/consulta-marcas";
import { MARCA_SISTEMA, esSistema, mazoPara, type Sistema } from "@/lib/consulta-mazos";
import { graficoConsulta, pideGrafico, type TipoGrafico } from "@/lib/consulta-astro";
import type { Idioma } from "@/lib/i18n/idiomas";
import { RESPUESTA_CUIDADO } from "@/lib/sibila/cuidado";
import { revisarCuidado, textoCuidado } from "@/lib/sibila/cuidado-aviso";
import { sitio } from "@/lib/correo";
import {
  ESPERA_ENTRE_MENSAJES_MS,
  GRACIA_MS,
  LARGO_MENSAJE,
  MAXIMO_FOTO_BASE64,
  MAXIMO_MENSAJES,
  TEMAS_FOTO,
  type TemaFoto,
  cartasMostradas,
  contextoConsulta,
  momentoPersona,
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
  let elegidas: number[] = [];
  let sistema: Sistema = "tarot";
  let foto: { tema: TemaFoto | null; base64: string } | null = null;
  try {
    const cuerpo = (await request.json()) as { mensaje?: string; inicio?: boolean; elegidas?: unknown; sistema?: unknown; foto?: { tema?: unknown; base64?: unknown } };
    if (esSistema(cuerpo.sistema)) sistema = cuerpo.sistema;
    mensaje = String(cuerpo.mensaje ?? "").trim().slice(0, LARGO_MENSAJE);
    inicio = cuerpo.inicio === true;
    if (Array.isArray(cuerpo.elegidas)) elegidas = [...new Set(cuerpo.elegidas.filter((n): n is number => Number.isInteger(n)))];
    if (cuerpo.foto && typeof cuerpo.foto.base64 === "string") {
      const base64 = cuerpo.foto.base64.replace(/^data:image\/jpeg;base64,/, "");
      if (base64.length > MAXIMO_FOTO_BASE64 || !/^[A-Za-z0-9+/=]+$/.test(base64)) return Response.json({ error: "foto_invalida" }, { status: 400 });
      const tema = (TEMAS_FOTO as readonly string[]).includes(String(cuerpo.foto.tema)) ? (cuerpo.foto.tema as TemaFoto) : null;
      foto = { tema, base64 };
    }
  } catch {
    /* sin cuerpo */
  }
  if (!inicio && mensaje.length < 1 && !foto && !elegidas.length) return Response.json({ error: "mensaje_vacio" }, { status: 400 });

  const [{ data: consulta }, { data: previos }, { data: perfil }, { data: lecturas }, { data: haComprado }, compras] = await Promise.all([
    supabase.from("consultas").select("id, idioma, vence_en, cartas, preguntas_max").eq("id", id).maybeSingle(),
    supabase.from("consultas_mensajes").select("rol, texto, creado_en").eq("consulta_id", id).order("creado_en", { ascending: true }).limit(200),
    supabase
      .from("perfiles")
      .select("nombre, fecha_nacimiento, hora_nacimiento, lugar_nacimiento, latitud, longitud, zona_horaria, creditos, ilimitado, circulo_hasta, pais")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("lecturas").select("tipo").eq("usuario_id", user.id).eq("estado", "lista").order("creado_en", { ascending: false }).limit(60),
    supabase.rpc("ha_comprado"),
    creditosVisibles(),
  ]);
  if (!consulta) return Response.json({ error: "no_encontrada" }, { status: 404 });
  // Alguien puede estar en peligro: sale el aviso, Sibila solo la acompaña y ni el tiempo ni los topes la dejan sin respuesta.
  const datosAviso = { texto: mensaje, anteriores: (previos ?? []).filter((m) => m.rol === "persona").map((m) => m.texto), canal: "la consulta escrita", quien: user.email ?? "cuenta sin correo", donde: "por correo, a la dirección de su cuenta", url: `${sitio()}/admin` };
  const cuidado = !inicio && Boolean(mensaje) && (await revisarCuidado(datosAviso));
  const respuestaCuidado = () =>
    new Response(RESPUESTA_CUIDADO[esIdioma(consulta.idioma) ? consulta.idioma : IDIOMA_PREDETERMINADO], { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  const restanteMs = new Date(consulta.vence_en).getTime() - Date.now();
  if (restanteMs < -GRACIA_MS) return cuidado ? respuestaCuidado() : Response.json({ error: "tiempo_agotado" }, { status: 402 });

  const historial = previos ?? [];
  // Sibila abre la consulta una sola vez, antes del primer mensaje de la persona.
  if (inicio && historial.length > 0) return Response.json({ error: "ya_iniciada" }, { status: 409 });
  const deLaPersona = historial.filter((m) => m.rol === "persona");
  if (deLaPersona.length >= MAXIMO_MENSAJES) return cuidado ? respuestaCuidado() : Response.json({ error: "limite_mensajes" }, { status: 429 });
  // «Pregunta suelta»: unos pocos mensajes (la pregunta, sus cartas y una aclaración) y la consulta se cierra.
  const maxPreguntas = consulta.preguntas_max;
  if (!inicio && maxPreguntas !== null && deLaPersona.length >= maxPreguntas) return cuidado ? respuestaCuidado() : Response.json({ error: "preguntas_agotadas" }, { status: 402 });
  const ultimaPregunta = !inicio && maxPreguntas !== null && deLaPersona.length + 1 >= maxPreguntas;
  const ultimo = deLaPersona.at(-1);
  if (ultimo && Date.now() - new Date(ultimo.creado_en).getTime() < ESPERA_ENTRE_MENSAJES_MS) {
    return Response.json({ error: "muy_rapido" }, { status: 429 });
  }

  const admin = getSupabaseAdmin();
  // La persona escogió cartas boca abajo: pasan a ser las siguientes de la baraja, en el orden en que las tocó.
  let cartas = (Array.isArray(consulta.cartas) ? consulta.cartas : []) as unknown as CartaConsulta[];
  const usadasAntes = cartasMostradas(historial.filter((m) => m.rol === "sibila").map((m) => normalizarMarcas(m.texto)));
  let notaEleccion = "";
  if (elegidas.length && sistema !== "tarot") {
    // Runas, Lenormand o baraja española: el servidor saca al azar las piezas que la persona tocó boca abajo.
    if (elegidas.length > 3) return Response.json({ error: "eleccion_invalida" }, { status: 400 });
    const piezas = mazoPara(sistema, (consulta.idioma as Idioma) ?? "es", elegidas.length);
    const marca = MARCA_SISTEMA[sistema];
    notaEleccion = `La persona acaba de escoger ${piezas.length} pieza(s) de ${sistema === "runas" ? "runas" : sistema === "lenormand" ? "Lenormand" : "baraja española"}, en este orden: ${piezas.map((p, i) => `${i + 1}) «${marca}:${p.id}» = ${p.claves}`).join("; ")}. Revélalas ahora una por una, cada una con su marca en su propio renglón, y léelas para su pregunta con la tradición de ese sistema (no las conviertas en tarot).`;
  } else if (elegidas.length) {
    const validas = elegidas.length <= 3 && elegidas.every((n) => n > usadasAntes && n <= cartas.length);
    if (!validas) return Response.json({ error: "eleccion_invalida" }, { status: 400 });
    const escogidas = elegidas.map((n) => cartas[n - 1]);
    const resto = cartas.slice(usadasAntes).filter((_, i) => !elegidas.includes(usadasAntes + i + 1));
    cartas = [...cartas.slice(0, usadasAntes), ...escogidas, ...resto];
    await admin.from("consultas").update({ cartas: cartas as unknown as never }).eq("id", id);
    notaEleccion = `La persona acaba de escoger ${escogidas.length} carta(s) boca abajo: son «CARTA:${usadasAntes + 1}»${escogidas.length > 1 ? ` a «CARTA:${usadasAntes + escogidas.length}»` : ""}. Revélalas ahora, una por una y en ese orden, y léelas para su pregunta.`;
  }
  if (!mensaje) mensaje = foto ? "📷" : "✦";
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
      const usadas = usadasAntes;
      // Carta astral, revolución solar, cielo de hoy o sinastría: se calcula de verdad y Sibila la dibuja con «GRAFICO:tipo».
      // Lo pidió en este mensaje, o lo pidió hace poco y ahora responde con la fecha que Sibila le preguntó.
      const recientes = [...deLaPersona.slice(-2).map((m) => m.texto), mensaje];
      const ultimaDeSibila = historial.filter((m) => m.rol === "sibila").at(-1)?.texto ?? "";
      let tipoGrafico: TipoGrafico | null = inicio ? null : pideGrafico(mensaje);
      if (!tipoGrafico && !inicio && !ultimaDeSibila.includes("«GRAFICO:") && /\d/.test(mensaje)) {
        tipoGrafico = recientes.slice(0, -1).map(pideGrafico).filter(Boolean).at(-1) ?? null;
      }
      const [memoria, anteriores, calculado] = await Promise.all([
        memoriaDeLaPersona(supabase, user.id, { maximo: 2 }).catch(() => ""),
        memoriaConsultas(supabase, user.id, id).catch(() => ""),
        tipoGrafico ? graficoConsulta(tipoGrafico, perfil ?? null, recientes.join("\n")).catch(() => null) : Promise.resolve(null),
      ]);
      const notaGrafico = !tipoGrafico || !calculado
        ? ""
        : "falta" in calculado
          ? `La persona pidió ${tipoGrafico === "carta" ? "su carta astral" : tipoGrafico === "revolucion" ? "su revolución solar" : tipoGrafico === "cielo" ? "el cielo de hoy" : "una sinastría"}, pero ${calculado.falta} Cuando te dé los datos, se la dibujas.`
          : `La persona pidió ${tipoGrafico === "carta" ? "su carta astral" : tipoGrafico === "revolucion" ? "su revolución solar" : tipoGrafico === "cielo" ? "el cielo de hoy para su signo" : "una sinastría"}. Estos son los datos CALCULADOS (reales, úsalos tal cual y no inventes otras posiciones):\n${calculado.entrada}\nEmpieza con una frase corta y luego escribe «GRAFICO:${tipoGrafico}» sola en su propio renglón: ahí se dibuja la rueda frente a la persona, signo por signo y planeta por planeta. Después léesela con calma (lo más importante primero) y termina con tu predicción.`;
      const enCirculo = Boolean(perfil?.ilimitado || (perfil?.circulo_hasta && new Date(perfil.circulo_hasta).getTime() > Date.now()));
      const sistema =
        sistemaConsulta(idiomaPagina, productosConsulta(diccionario(idiomaPagina), idiomaPagina, compras)) +
        // En hindi, la astrología védica con su vocabulario y sus límites (sin asustar con Sade Sati ni vender piedras).
        (idiomaPagina === "hi" && manualJyotish() ? `\n\nManual de referencia de Arcana para la astrología védica (sus reglas mandan):\n\n${manualJyotish()}` : "");
      const contexto = contextoConsulta({
        persona: perfil ?? null,
        cartas,
        usadas,
        minutosRestantes: Math.max(0, Math.ceil(restanteMs / 60_000)),
        memoria,
        anteriores,
        momento: momentoPersona(request.headers.get("x-vercel-ip-timezone")),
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
          `Nuevo mensaje de la persona: ${datoDeUsuario(mensaje, LARGO_MENSAJE)}\n\n` +
          (notaEleccion ? `${notaEleccion}\n\n` : "") +
          (notaGrafico ? `${notaGrafico}\n\n` : "") +
          (ultimaPregunta ? "Es el último mensaje de esta pregunta suelta: responde completa (con tu predicción) y despídete con calidez; si quiere seguir, puede abrir otra consulta.\n\n" : "") +
          (foto ? `La persona te envió la foto${foto.tema ? ` (${foto.tema})` : ""} que le pediste: está adjunta. Mírala con atención y nombra lo que ves antes de interpretarla.\n\n` : "") +
          "Responde como Sibila, solo con tu mensaje de chat.");
      const imagenes: ImagenEntrada[] | undefined = foto ? [{ mediaType: "image/jpeg", base64: foto.base64 }] : undefined;
      const texto = cuidado
        ? await textoCuidado({ entrada: `${conversacion ? `Conversación hasta ahora:\n${conversacion}\n\n` : ""}Nuevo mensaje de la persona: ${datoDeUsuario(mensaje, LARGO_MENSAJE)}`, mensaje, suyos: historial.filter((m) => m.rol === "persona").map((m) => m.texto), dichas: historial.filter((m) => m.rol === "sibila").map((m) => m.texto).reverse(), idioma: idiomaPagina, funcion: "consulta · cuidado" }, datosAviso)
        : await generarTexto(usuario, sistema, {
          idioma: inicio ? idiomaPagina : "auto",
          effort: foto ? "medium" : "low",
          maxTokens: foto ? 1200 : 700,
          cachear: true,
          funcion: inicio ? "consulta-inicio" : foto ? "consulta-foto" : "consulta",
          ...(imagenes ? { imagenes, conocimiento: foto?.tema ? manualPara(foto.tema, idiomaPagina) : undefined } : {}),
        }, enviar);
      if (cuidado) enviar(texto);
      await admin.from("consultas_mensajes").insert({ consulta_id: id, usuario_id: user.id, rol: "sibila", texto: normalizarMarcas(texto.trim()) });
      if (ultimaPregunta && !cuidado) await admin.from("consultas").update({ vence_en: new Date().toISOString() }).eq("id", id);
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
