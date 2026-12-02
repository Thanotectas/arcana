import type { Metadata } from "next";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { sitio } from "@/lib/correo";
import { claveEscenario, despedidaReciente, escenarioActivo, horaCierre, maximoDiario, normalizar } from "@/lib/en-vivo";
import { creditosVoz, vozConfigurada } from "@/lib/redes/voz";
import { youtubeConectado } from "@/lib/redes/youtube";
import { metaConfigurado } from "@/lib/redes/meta";
import { publicacionDelDirecto } from "@/lib/en-vivo-facebook";
import { AlternarCodigo, CierreDirecto, CrearCodigo, DireccionEscenario, InterruptorVivo, LanzarJuego, PausaPresentador, PreguntaManual, VaciarCola } from "@/components/admin/ControlEnVivo";
import { listarCodigos, venceSugerido } from "@/lib/pagos/codigos";
import { vivoVigente } from "@/lib/en-vivo-ahora";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sibila en vivo", robots: { index: false, follow: false } };

const NOMBRE_TIPO: Record<string, string> = { tarot: "Tarot", aura: "Aura", numerologia: "Numerología", horoscopo: "Horóscopo", chocolate: "Chocolate", mano: "Mano", huevo: "Huevo", carta: "Carta astral", sinastria: "Sinastría", pendulo: "Péndulo", iching: "I Ching", runas: "Runas", lenormand: "Lenormand", baraja: "Baraja", chino: "Chino" };
const ORIGEN: Record<string, string> = { chat: "Chat (YouTube / TikTok)", facebook: "Facebook", manual: "A mano", pagina: "Página (/vivo o la sala)", sistema: "Para todos" };

/** Control de «Sibila en vivo»: dirección del escenario para OBS, estado, fila de consultas y lecturas. */
export default async function PaginaAdminEnVivo() {
  await requerirAdmin();
  const admin = getSupabaseAdmin();
  const hoy = `${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date())}T05:00:00.000Z`;
  const [{ data: estado }, { data: filaGuardada }, { data: leidasGuardadas }, { count: leidasHoy }, conectado, transmitiendo] = await Promise.all([
    admin.from("en_vivo_estado").select("*").eq("id", 1).maybeSingle(),
    admin.from("en_vivo_preguntas").select("id, origen, tipo, autor, texto, estado, creado_en").in("estado", ["pendiente", "leyendo"]).order("creado_en").limit(30),
    admin.from("en_vivo_preguntas").select("id, origen, tipo, autor, texto, estado, lectura, detalle, leida_en").in("estado", ["leida", "omitida"]).order("leida_en", { ascending: false }).limit(15),
    admin.from("en_vivo_preguntas").select("id", { count: "exact", head: true }).eq("estado", "leida").gte("leida_en", hoy),
    youtubeConectado(admin),
    escenarioActivo(admin),
  ]);
  // Las guardadas con marca («[pendulo] …», sin la migración 0044) se muestran con su tipo verdadero.
  const fila = filaGuardada?.map(normalizar);
  const leidas = leidasGuardadas?.map(normalizar);
  const codigos = await listarCodigos(admin);
  const [aviso, creditos] = await Promise.all([publicacionDelDirecto().catch(() => null), creditosVoz()]);
  const proximoDomingo = venceSugerido();
  const fechaHora = (iso: string | null) => (iso ? new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" }).format(new Date(iso)) : "no vence");
  const url = `${sitio()}/en-vivo/escenario?clave=${claveEscenario()}`;
  const hora = (iso: string | null) => (iso ? new Intl.DateTimeFormat("es-CO", { hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" }).format(new Date(iso)) : "");
  const cierre = new Date(horaCierre(estado));
  const horaInput = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Bogota" }).format(cierre);
  const despedida = despedidaReciente(estado);
  const punto = (ok: boolean) => <span className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? "bg-exito" : "bg-peligro"}`} />;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Sibila en vivo</h1>
        <p className="mt-2 text-texto-suave">
          Directos de YouTube donde Sibila lee en voz alta: tarot, aura, numerología y horóscopo a quien escribe en el chat, y la limpia con huevo, la taza de chocolate o la mano de quien sube la foto en{" "}
          <a href="/vivo" className="text-oro-suave underline">miarcana.com/vivo</a> (el QR sale en pantalla).
        </p>
      </div>

      <section className={`tarjeta space-y-2 p-5 ${vivoVigente(estado) ? "border-red-400/60" : ""}`}>
        <h2 className="font-display text-2xl font-semibold">Directo a cualquier hora</h2>
        <p className="text-sm text-texto-suave">Prende esto cuando empieces un LIVE fuera del horario: la web, la Sala y Sibila en redes anuncian que estás en vivo, y Sibila no se despide por el horario. Al apagarlo, se despide.</p>
        <InterruptorVivo prendido={vivoVigente(estado)} en={estado?.vivo_en === "youtube" ? "youtube" : "tiktok"} desde={vivoVigente(estado) ? (estado?.vivo_desde ?? null) : null} />
      </section>

      {vozConfigurada() && <AvisoCreditos creditos={creditos} />}

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Estado</h2>
        <ul className="space-y-1.5 text-sm">
          <li className="flex items-center gap-2">{punto(conectado)} YouTube {conectado ? "conectado" : "sin conectar (conéctalo en /admin/redes)"}</li>
          <li className="flex items-center gap-2">{punto(vozConfigurada())} Voz de Sibila {vozConfigurada() ? "activa" : "sin configurar (sin voz, solo subtítulos)"}</li>
          <li className="flex items-center gap-2">{punto(transmitiendo)} Escenario {transmitiendo ? `transmitiendo (último pedido ${hora(estado?.latido_en ?? null)})` : "apagado"}</li>
          <li className="flex items-center gap-2">{punto(Boolean(estado?.live_chat_id))} Directo de YouTube {estado?.live_chat_id ? "encontrado: leyendo el chat" : "no encontrado todavía (se busca solo cuando el escenario está prendido)"}</li>
          <li className="flex items-center gap-2">
            {punto(Boolean(estado?.fb_live_id))} Directo de Facebook{" "}
            {!metaConfigurado()
              ? "sin token de la página (META_PAGE_TOKEN)"
              : estado?.fb_live_id
                ? "encontrado: leyendo los comentarios"
                : `no encontrado todavía${estado?.fb_detalle ? ` (${estado.fb_detalle})` : " (se busca solo cuando el escenario está prendido)"}`}
          </li>
          <li className="flex items-center gap-2">
            {punto(Boolean(aviso))} Publicación de aviso en Facebook{" "}
            {aviso ? `encontrada («${aviso.texto}…»): sus comentarios con signo o pregunta entran a la fila` : "no encontrada (publica en la página, en las últimas 20 horas, un aviso que diga «EN VIVO»)"}
          </li>
          <li className="text-texto-suave">Lecturas hoy: {leidasHoy ?? 0} de {maximoDiario()} (tope diario por gasto de voz)</li>
        </ul>
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Escenario para OBS</h2>
        <p className="text-sm text-texto-suave">Esta dirección es secreta: quien la tenga puede mover la fila. Pégala en OBS como fuente de navegador.</p>
        <DireccionEscenario url={url} />
        <p className="text-sm text-texto-suave">
          <strong className="text-oro-suave">Solo Facebook (horizontal, con música de fondo):</strong> no espera a YouTube ni a Instagram y las lecturas
          «para todos» salen cada 5 minutos sin preguntas.
        </p>
        <DireccionEscenario url={`${url}&red=facebook&musica=15`} />
        <p className="text-sm text-texto-suave">
          <strong className="text-oro-suave">Instagram en árabe (vertical 1080×1920):</strong> la pantalla y las frases de Sibila en árabe; cada lectura sale en el
          idioma de su pregunta. En OBS, el lienzo en 1080×1920 y la emisión con la URL y la clave que da instagram.com → Crear → Video en vivo.
        </p>
        <DireccionEscenario url={`${url}&formato=vertical&idioma=ar&frases=1`} />
        <p className="text-sm text-texto-suave">Versión vertical para TikTok LIVE (1080×1920):</p>
        <DireccionEscenario url={`${url}&formato=vertical`} />
        <p className="text-sm text-texto-suave">Vertical con tu cámara grande (recomendada en TikTok: así no lo marca como «contenido pregrabado»):</p>
        <DireccionEscenario url={`${url}&formato=vertical&camara=grande`} />
        <p className="text-sm text-texto-suave">
          <strong className="text-oro-suave">TikTok (recomendada):</strong> tu cámara en grande y Sibila sin voz: ella elige las cartas y escribe la lectura, y tú la lees en
          voz alta. TikTok restringe el LIVE cuando el audio es una voz reproducida («contenido pregrabado o copiado»), aunque salgas en cámara.
        </p>
        <DireccionEscenario url={`${url}&formato=vertical&camara=completa&voz=presentador`} />
        <p className="text-sm text-texto-suave">
          Va sin música y con Sibila en foto (no en video): lo que suena o se mueve solo en bucle es lo que TikTok marca como «pregrabado».
          Si aun así quieres la música de Arcana, agrega al final <code>&amp;musica=5</code>.
        </p>
        <p className="text-sm">
          <a href="/admin/en-vivo/pantalla" className="font-semibold text-oro-suave underline">
            👀 Leer el chat de TikTok desde tu pantalla
          </a>{" "}
          <span className="text-texto-suave">(Claude mira el chat de LIVE Studio y pone las consultas en la fila sola).</span>
        </p>
        <p className="text-sm text-texto-suave">
          Apuntador: <strong className="text-oro-suave">NO va en LIVE Studio</strong>. Ábrelo en el celular (o en otra pantalla) y lee desde ahí lo que escribe Sibila.
          En LIVE Studio va el escenario de arriba (el que dice /en-vivo/escenario).
        </p>
        <DireccionEscenario url={url.replace("/en-vivo/escenario?", "/en-vivo/apuntador?")} />
        <p className="text-sm text-texto-suave">
          Dos plataformas a la vez (por ejemplo YouTube en OBS y TikTok en LIVE Studio): abre el escenario normal en una y esta copia
          espejo en la otra. El espejo no toma consultas: muestra y dice lo mismo que el principal, en vertical (necesita la migración 0051).
        </p>
        <DireccionEscenario url={`${url}&formato=vertical&camara=grande&espejo=1`} />
        <ol className="list-decimal space-y-1 pl-5 text-sm text-texto-suave">
          <li>OBS → Fuentes → <strong>+</strong> → <strong>Navegador</strong>. URL: la de arriba. Ancho 1920, alto 1080. Marca «Controlar el audio a través de OBS».</li>
          <li>En YouTube Studio → <strong>Crear → Emitir en directo</strong> → copia la <strong>clave de transmisión</strong>.</li>
          <li>OBS → Ajustes → Emisión → Servicio YouTube → pega la clave. Luego <strong>Iniciar transmisión</strong>.</li>
          <li>Al minuto, el estado de arriba debe decir «Directo encontrado». Sibila empieza a leer el chat.</li>
        </ol>
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Cierre</h2>
        <p className="text-sm text-texto-suave">
          {despedida
            ? `Sibila ya se despidió (${hora(despedida)}): el escenario muestra la pantalla final. Ya puedes «Finalizar transmisión» en OBS. Si quieres seguir, pon una hora más tarde.`
            : `Sibila se despide ${fechaHora(cierre.toISOString())}: termina la lectura en curso, dice cuántas consultas leyó, invita a suscribirse y queda la pantalla final. Después finaliza la transmisión en OBS.`}
        </p>
        <CierreDirecto hora={horaInput} />
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Código de oferta</h2>
        <p className="text-sm text-texto-suave">
          Créditos extra en cualquier compra, sin cambiar el precio. La gente entra por <strong>miarcana.com/c/CÓDIGO</strong> o lo escribe en /creditos. Sibila dice el código vigente en sus frases del directo.
        </p>
        {codigos.length > 0 && (
          <ul className="divide-y divide-borde text-sm">
            {codigos.map((c) => (
              <li key={c.codigo} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                <span className={`font-mono font-semibold ${c.activo ? "text-oro-suave" : "text-texto-suave line-through"}`}>{c.codigo}</span>
                <span>+{c.creditos_extra} créditos</span>
                <span className="text-texto-suave">{c.usos} uso{c.usos === 1 ? "" : "s"}{c.cupo != null ? ` de ${c.cupo}` : ""}</span>
                <span className="text-texto-suave">vence: {fechaHora(c.vence_en)}</span>
                {c.nota && <span className="text-xs text-texto-suave">· {c.nota}</span>}
                <AlternarCodigo codigo={c.codigo} activo={c.activo} />
              </li>
            ))}
          </ul>
        )}
        <CrearCodigo venceSugerido={proximoDomingo} />
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">La carta escondida</h2>
        <p className="text-sm text-texto-suave">
          Sibila esconde una carta, da cuatro pistas en voz alta (unos 17 segundos entre una y otra) y el chat adivina. Quien la escriba primero pasa de primero en la fila. Sin
          nadie en la fila, Sibila la lanza sola como mucho cada 20 minutos.
        </p>
        <LanzarJuego />
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Pausa para el presentador</h2>
        <p className="text-sm text-texto-suave">Sibila termina la frase que está diciendo y espera en silencio, sin tomar la siguiente consulta, para que hables tú (saludar, leer la pregunta) sin que se crucen las voces.</p>
        <PausaPresentador />
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Agregar una consulta</h2>
        <p className="text-sm text-texto-suave">Pasa primero en la fila. Sirve para probar el escenario sin directo o para leerle a alguien que te escribió por otro lado.</p>
        <PreguntaManual />
      </section>

      <section className="tarjeta space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold">En la fila ({fila?.length ?? 0})</h2>
          <VaciarCola />
        </div>
        {fila?.length ? (
          <ul className="divide-y divide-borde text-sm">
            {fila.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-x-3 py-2">
                <span className="w-16 text-texto-suave">{hora(p.creado_en)}</span>
                <span className="w-28">{NOMBRE_TIPO[p.tipo]}</span>
                <span className="w-28 text-texto-suave">{ORIGEN[p.origen]}</span>
                <span className="font-semibold">{p.autor}</span>
                {p.estado === "leyendo" && <span className="text-oro-suave">leyendo…</span>}
                {p.texto && <span className="basis-full text-texto-suave">«{p.texto}»</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-texto-suave">Nada en la fila.</p>
        )}
      </section>

      <section className="tarjeta space-y-3 p-5">
        <h2 className="font-display text-2xl font-semibold">Últimas lecturas</h2>
        {leidas?.length ? (
          <ul className="space-y-3 text-sm">
            {leidas.map((p) => (
              <li key={p.id} className="rounded-xl border border-borde p-3">
                <p>
                  <span className="text-texto-suave">{hora(p.leida_en)}</span> · {NOMBRE_TIPO[p.tipo]} · <strong>{p.autor}</strong>{" "}
                  <span className={p.estado === "leida" ? "text-exito" : "text-peligro"}>{p.estado === "leida" ? "leída" : "omitida"}</span>
                </p>
                {p.texto && <p className="text-texto-suave">«{p.texto}»</p>}
                {p.lectura && <p className="mt-1">{p.lectura}</p>}
                {p.estado === "omitida" && p.detalle && <p className="mt-1 text-xs text-texto-suave">{p.detalle}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-texto-suave">Todavía no hay lecturas.</p>
        )}
      </section>
    </div>
  );
}

/** Lo que gasta, más o menos, un directo de ~50 lecturas en español (unos 700 caracteres cada una). */
const CREDITOS_POR_DIRECTO = 35_000;

/** Créditos de ElevenLabs: cuántos quedan, cuántos directos alcanzan y la voz de la sala en otros idiomas. */
function AvisoCreditos({ creditos }: { creditos: Awaited<ReturnType<typeof creditosVoz>> }) {
  const idiomasSala = (process.env.SALA_VOZ_IDIOMAS ?? "").trim();
  if (!creditos) {
    return (
      <section className="tarjeta space-y-1 border-oro/40 p-5 text-sm">
        <h2 className="font-display text-2xl font-semibold">Voz de Sibila (ElevenLabs)</h2>
        <p className="text-texto-suave">No se pudieron leer los créditos: la clave de ElevenLabs necesita el permiso «User → Read». Revísalos en elevenlabs.io → Subscription.</p>
      </section>
    );
  }
  const pct = creditos.limite ? Math.round((creditos.quedan / creditos.limite) * 100) : 0;
  const directos = Math.floor(creditos.quedan / CREDITOS_POR_DIRECTO);
  const nivel = directos < 1 ? "peligro" : directos < 2 ? "oro" : "exito";
  const renueva = creditos.renueva ? new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", timeZone: "America/Bogota" }).format(new Date(creditos.renueva)) : null;
  return (
    <section className={`tarjeta space-y-3 p-5 ${nivel === "peligro" ? "border-peligro/60" : nivel === "oro" ? "border-oro/60" : ""}`}>
      <h2 className="font-display text-2xl font-semibold">Voz de Sibila (ElevenLabs)</h2>
      <p className="text-sm">
        Quedan <strong className={nivel === "peligro" ? "text-peligro" : nivel === "oro" ? "text-oro-suave" : "text-exito"}>{creditos.quedan.toLocaleString("es-CO")}</strong> de{" "}
        {creditos.limite.toLocaleString("es-CO")} créditos ({pct} %){renueva ? `; se renuevan el ${renueva}` : ""}.
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full ${nivel === "peligro" ? "bg-peligro" : nivel === "oro" ? "bg-oro" : "bg-exito"}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-sm text-texto-suave">
        {directos < 1
          ? "No alcanza para un directo completo: Sibila puede quedarse sin voz a mitad. Recarga créditos o haz un directo corto."
          : `Alcanza para unos ${directos} directo${directos === 1 ? "" : "s"} en español (~${CREDITOS_POR_DIRECTO.toLocaleString("es-CO")} créditos cada uno).`}{" "}
        Voz de la sala en otros idiomas: {idiomasSala ? <strong>{idiomasSala}</strong> : "apagada (solo subtítulos)"}; cada idioma con voz suma ~17.500 créditos por directo (SALA_VOZ_IDIOMAS en Vercel).
      </p>
    </section>
  );
}
