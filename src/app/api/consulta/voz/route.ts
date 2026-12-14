import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getIdioma } from "@/lib/i18n/servidor";
import { IDIOMA_PARA_IA } from "@/lib/i18n/idiomas";
import { generarTexto } from "@/lib/ia";
import { memoriaDeLaPersona } from "@/lib/lecturas/memoria";
import { memoriaConsultas } from "@/lib/consulta-memoria";
import { AGENTE_VOZ, barajarConsulta, cartaParaVoz, momentoPersona, resumenCliente, type CartaConsulta } from "@/lib/consulta";
import { signoPorFecha } from "@/lib/zodiaco";
import { tarifaValida } from "@/lib/consulta-tarifas";
import { mazosParaLlamada } from "@/lib/consulta-mazos";
import { mercadoYFactor } from "@/lib/consulta-mercado";
import { datoDeUsuario } from "@/lib/seguridad";

export const maxDuration = 30;

/**
 * Abre (o retoma) una llamada de voz con Sibila y devuelve la URL firmada de ElevenLabs para conectarse, con lo que
 * Sibila necesita saber de la persona (variables dinámicas). La base decide si es gratis o cobra la sesión.
 * La clave de ElevenLabs nunca sale del servidor: el navegador solo recibe una URL de un solo uso.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "no_autenticado" }, { status: 401 });
  const clave = (process.env.ELEVENLABS_API_KEY ?? "").trim();
  if (!clave) return Response.json({ error: "sin_voz" }, { status: 503 });

  const idioma = await getIdioma();
  let minutos: unknown = 15;
  let usarGuardados = false;
  try {
    const cuerpo = (await request.json()) as { minutos?: unknown; guardados?: unknown };
    minutos = cuerpo.minutos;
    usarGuardados = cuerpo.guardados === true;
  } catch {
    /* sin cuerpo: sesión corta */
  }
  const { mercado, factor } = await mercadoYFactor();
  const sesion = tarifaValida(mercado, "voz", minutos);
  // Con «guardados» abre la llamada con los minutos que la persona guardó (sin cobrar).
  const { data, error } = usarGuardados
    ? await getSupabaseAdmin().rpc("retomar_consulta", { p_usuario: user.id, p_idioma: idioma, p_modo: "voz" })
    : await getSupabaseAdmin().rpc("iniciar_consulta", {
        p_usuario: user.id,
        p_idioma: idioma,
        p_minutos: sesion.minutos,
        p_modo: "voz",
        p_mercado: mercado,
        p_factor: factor,
      });
  if (error) {
    console.error("[voz] no se pudo abrir", error.message);
    return Response.json({ error: "guardar" }, { status: 500 });
  }
  const fila = data?.[0];
  if (!fila) return Response.json({ error: "sin_creditos" }, { status: 402 });

  const admin = getSupabaseAdmin();
  const [{ data: actual }, { data: perfil }, { data: lecturas }, { data: haComprado }, memoria, anteriores] = await Promise.all([
    admin.from("consultas").select("cartas").eq("id", fila.id).maybeSingle(),
    supabase.from("perfiles").select("nombre, fecha_nacimiento, hora_nacimiento, lugar_nacimiento, creditos, ilimitado, circulo_hasta, pais").eq("id", user.id).maybeSingle(),
    supabase.from("lecturas").select("tipo").eq("usuario_id", user.id).eq("estado", "lista").order("creado_en", { ascending: false }).limit(60),
    supabase.rpc("ha_comprado"),
    memoriaDeLaPersona(supabase, user.id, { maximo: 2 }).catch(() => ""),
    memoriaConsultas(supabase, user.id, fila.id).catch(() => ""),
  ]);
  let cartas = (Array.isArray(actual?.cartas) ? actual.cartas : []) as unknown as CartaConsulta[];
  if (cartas.length === 0) {
    cartas = barajarConsulta();
    await admin.from("consultas").update({ cartas: cartas as unknown as never }).eq("id", fila.id);
  }

  // La URL firmada necesita una clave con permiso de Agentes: si la principal no lo tiene (401), se usa la de la
  // videollamada (ELEVENLABS_LIVEAVATAR_KEY, con lectura de Agentes).
  const pedirUrl = (k: string) =>
    fetch(`https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${AGENTE_VOZ}`, { headers: { "xi-api-key": k }, cache: "no-store" });
  let res = await pedirUrl(clave);
  const respaldo = (process.env.ELEVENLABS_LIVEAVATAR_KEY ?? "").trim();
  if ((res.status === 401 || res.status === 403) && respaldo) res = await pedirUrl(respaldo);
  const firmada = (await res.json().catch(() => ({}))) as { signed_url?: string; detail?: unknown };
  if (!res.ok || !firmada.signed_url) {
    console.error("[voz] ElevenLabs no dio la URL firmada", res.status, JSON.stringify(firmada.detail ?? "").slice(0, 200));
    // La llamada no pudo empezar: lo que pagó queda guardado para cuando vuelva (los minutos gratis no se guardan).
    await admin.rpc("pausar_consulta", { p_usuario: user.id, p_consulta: fila.id }).then(() => null, () => null);
    return Response.json({ error: "voz_no_disponible" }, { status: 502 });
  }

  // Lo que Sibila sabe de la persona al empezar (información, no instrucciones).
  const nombre = perfil?.nombre?.split(" ")[0]?.slice(0, 40) ?? "";
  const [, mes, dia] = (perfil?.fecha_nacimiento ?? "").split("-").map(Number);
  const signo = mes && dia ? signoPorFecha(mes, dia).nombre : "";
  const enCirculo = Boolean(perfil?.ilimitado || (perfil?.circulo_hasta && new Date(perfil.circulo_hasta).getTime() > Date.now()));
  const contexto = [
    `Idioma de la página: ${IDIOMA_PARA_IA[idioma]} (empieza en ese idioma; si te habla en otro, cambia).`,
    momentoPersona(request.headers.get("x-vercel-ip-timezone")),
    perfil?.fecha_nacimiento ? `Nació el ${perfil.fecha_nacimiento}${perfil.hora_nacimiento ? ` a las ${perfil.hora_nacimiento}` : ""}${perfil.lugar_nacimiento ? ` en ${datoDeUsuario(perfil.lugar_nacimiento, 80)}` : ""}${signo ? ` (signo solar: ${signo})` : ""}.` : "No dejó datos de nacimiento.",
    resumenCliente({ tipos: (lecturas ?? []).map((l) => l.tipo), creditos: perfil?.ilimitado ? 999 : perfil?.creditos ?? 0, enCirculo, haComprado: Boolean(haComprado), pais: perfil?.pais ?? null }),
    memoria ? `Sus lecturas anteriores:\n${memoria}` : "",
    anteriores ? `Lo que te contó en consultas anteriores (recuérdalo y pregúntale cómo le fue):\n${anteriores}` : "",
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 9000);

  // El saludo lo dice Sibila apenas conecta: personal, corto y en el idioma de la página.
  const saludo = await generarTexto(
    `Datos de la persona:\nNombre: ${nombre ? datoDeUsuario(nombre, 40) : "(sin nombre)"}\n${contexto}\n\nEscribe SOLO el saludo con el que abres la llamada.`,
    `Eres Sibila, la lectora de Arcana, y acabas de contestar una llamada de voz. Escribe en ${IDIOMA_PARA_IA[idioma]} un saludo hablado de 15 a 40 palabras: por su nombre si lo hay, cálido y natural. En vez de un saludo genérico, nombra UN detalle verdadero que salga de sus datos (un rasgo de su signo que se nota en cómo vive el amor o el trabajo, o lo que te contó la última vez), dicho con humildad, como una intuición que ella confirma o corrige («sospecho que…, ¿me equivoco?»). Si no hay datos, no inventes: solo calidez. Termina con una pregunta abierta sobre qué la trae hoy. Sin emojis, sin comillas, sin marcas.`,
    { idioma, nivel: "economico", effort: "low", maxTokens: 200, funcion: "voz-saludo" },
  ).catch(() => "");

  return Response.json({
    id: fila.id,
    venceEn: fila.vence_en,
    costo: fila.costo,
    gratis: fila.gratis,
    signedUrl: firmada.signed_url,
    cartas: cartas.map((c) => cartaParaVoz(c, idioma)),
    // Runas, Lenormand y baraja española, por si la persona pide otro sistema (el tarot es la baraja de la consulta).
    mazos: mazosParaLlamada(idioma),
    variables: {
      nombre: nombre || "-",
      minutos: String(Math.max(1, Math.round((new Date(fila.vence_en).getTime() - Date.now()) / 60_000))),
      contexto,
      saludo: saludo.trim() || (nombre ? `${nombre}, hola, soy Sibila. Cuéntame, ¿qué te trae hoy?` : "Hola, soy Sibila. Cuéntame, ¿qué te trae hoy?"),
    },
    idioma,
    // La voz de los videos de Sibila (si está configurada), para que la llamada suene igual que en redes.
    voz: (process.env.ELEVENLABS_VOICE_ID ?? "").trim() || null,
  });
}
