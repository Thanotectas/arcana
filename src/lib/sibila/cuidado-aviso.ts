import "server-only";
import { correosAdmin } from "@/lib/admin";
import { enviarCorreo, escaparHtml, sitio } from "@/lib/correo";
import { generarTexto } from "@/lib/ia";
import type { Idioma } from "@/lib/i18n/idiomas";
import { daAyuda, daLinea, daNumeroAjeno, daSalida, instruccionCuidado, instruccionEscucha, leerMarcaCuidado, notaCuidado, pideLinea, RESPUESTA_CUIDADO, RESPUESTA_ESCUCHA, senalDePeligro, sinLineaRepetida, vendeAlgo, type Peligro } from "./cuidado";
import { sinEtiquetas } from "./sin-etiquetas";

const QUE_PASA: Record<Peligro, string> = {
  vida: "habló de quitarse la vida o de hacerse daño",
  violencia: "contó que vive violencia",
  menores: "teme hacerles daño a sus hijos, o ya perdió el control con ellos",
  terceros: "contó que otra persona les hace daño a unos niños o los amenaza",
};

/**
 * Aviso inmediato al equipo (todas las cuentas de ADMIN_CORREOS): alguien puede estar en peligro. Se intenta dos veces.
 * Devuelve true si le llegó al menos a una persona; quien llama lo deja anotado y, si no llegó, vuelve a intentarlo con
 * el siguiente mensaje.
 */
export async function avisarPeligro(d: { canal: string; quien: string; peligro: Peligro | "nota"; hilo: { rol: string; contenido: string }[]; donde: string; url?: string }): Promise<boolean> {
  const hora = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date());
  const que = d.peligro === "nota" ? "puede estar en peligro (lo notó Sibila)" : QUE_PASA[d.peligro];
  const conversacion = d.hilo.slice(-12).map((m) => `${m.rol === "persona" ? "Persona" : "Sibila"}: ${m.contenido.slice(0, 600)}`).join("\n");
  const url = d.url ?? `${sitio()}/admin/redes`;
  const cuerpo = `Una persona ${que}. Fue por ${d.canal}, el ${hora} (hora de Bogotá).\n\nQuién: ${d.quien}\nDónde responder: ${d.donde}\n\nSibila dejó de leer y de vender en esa conversación, y le preguntó si está a salvo. Escríbele tú en cuanto puedas: dile que eres una persona del equipo, pregúntale cómo está ahora y si hay alguien con ella. En violencia, escribe solo si es seguro: otra persona puede ver el chat.`;
  const html = `<div style="font-family:Georgia,serif;color:#ece6f7;background:#0b0716;padding:28px;border-radius:16px">
<p style="font-size:13px;letter-spacing:3px;text-transform:uppercase;color:#ff9b9b;margin:0 0 8px">Urgente · ${escaparHtml(d.canal)}</p>
<h1 style="font-size:22px;color:#f1d99a;margin:0 0 12px">Una persona ${escaparHtml(que)}</h1>
<p style="white-space:pre-wrap;color:#ece6f7;line-height:1.5">${escaparHtml(cuerpo)}</p>
<pre style="white-space:pre-wrap;font-family:inherit;color:#d9d2ea;line-height:1.5;border-top:1px solid #3a2f55;padding-top:12px">${escaparHtml(conversacion)}</pre>
<p style="margin:20px 0 0"><a href="${url}" style="color:#f1d99a">Ver la conversación en el panel</a></p>
</div>`;
  let llego = false;
  for (const para of correosAdmin()) {
    for (let intento = 0; intento < 2; intento++) {
      const r = await enviarCorreo({ para, asunto: `URGENTE · ${d.canal}: una persona puede estar en peligro`, html, texto: `${cuerpo}\n\n${conversacion}\n\n${url}`, etiqueta: "cuidado" });
      if (r.ok) {
        llego = true;
        break;
      }
      console.error("[cuidado] aviso no enviado:", r.error);
    }
  }
  return llego;
}

export interface DatosAviso {
  texto: string;
  /** Solo lo que escribió la persona, de lo más viejo a lo más reciente. */
  anteriores: string[];
  canal: string;
  quien: string;
  donde: string;
  url: string;
}

const hiloDePersona = (d: DatosAviso) => [...d.anteriores, d.texto].map((contenido) => ({ rol: "persona", contenido }));

/**
 * Para los chats que no son de redes (Telegram, la burbuja de la página, el chat de la cuenta y la consulta escrita):
 * ¿este mensaje o los anteriores de la persona traen una señal? Si la trae este, sale el aviso. `anteriores`: solo lo que
 * escribió la persona. Nunca lanza un error: la respuesta a la persona va primero.
 */
export async function revisarCuidado(d: DatosAviso): Promise<boolean> {
  const peligro = senalDePeligro(d.texto);
  if (peligro) {
    await avisarPeligro({ ...d, peligro, hilo: hiloDePersona(d) }).catch((e) => console.error("[cuidado] aviso:", e instanceof Error ? e.message : e));
  }
  return peligro !== null || d.anteriores.some((t) => senalDePeligro(t) !== null);
}

interface PedidoCuidado {
  /** La conversación y el mensaje nuevo, ya armados para el modelo. */
  entrada: string;
  /** Solo el mensaje nuevo de la persona: con él se sabe si trae una señal o si pide un número. */
  mensaje: string;
  /** Lo que Sibila ya respondió en esta conversación, de lo más reciente a lo más viejo. */
  dichas: string[];
  /** Lo que ella escribió antes: de ahí sale el país, y con él la línea de ayuda. */
  suyos: string[];
  idioma: Idioma;
  funcion: string;
  tipo?: "mensaje" | "comentario" | "chat";
  /** Hay una señal en este mensaje aunque no esté dicha con las palabras de senalDePeligro (la notó Sibila). */
  notada?: boolean;
}

const limpiar = (texto: string) => sinEtiquetas(leerMarcaCuidado(texto).texto).replace(/^#+\s*/gm, "").replace(/\*\*/g, "").trim();

/**
 * Lo que Sibila le responde a quien puede estar en peligro. Se revisa entero antes de mandarlo (por eso no se transmite
 * letra a letra): si la IA falla, o si trae la página, precios o alguna marca, va la respuesta fija en su idioma. La
 * línea de ayuda va una vez: si la repite sin una señal nueva y sin que se la pidan, se rehace una vez y, si insiste, se
 * quita esa frase. `alerta`: Sibila vio en este mensaje un peligro que las palabras no mostraban.
 */
export async function responderCuidado(d: PedidoCuidado): Promise<{ texto: string; alerta: boolean }> {
  const tipo = d.tipo ?? "chat";
  const senal = senalDePeligro(d.mensaje);
  const peligro = senal ?? (d.notada ? ("nota" as const) : null);
  const escribir = (enPeligro: Peligro | "nota" | null, extra = "") =>
    generarTexto(`${d.entrada}\n${notaCuidado({ mensaje: d.mensaje, dichas: d.dichas, suyos: d.suyos, peligro: enPeligro })}${extra}`, instruccionCuidado(tipo), { effort: "low", maxTokens: 2500, nivel: "estandar", idioma: d.idioma === "es" ? "auto" : d.idioma, funcion: d.funcion }).catch((e) => {
      console.error("[cuidado] respuesta:", e instanceof Error ? e.message : e);
      return "";
    });
  let escrita = await escribir(peligro);
  let alerta = leerMarcaCuidado(escrita).marcada;
  if (!peligro && !alerta && d.dichas.some(daAyuda) && !pideLinea(d.mensaje) && daAyuda(escrita)) {
    const otra = await escribir(null, "\n(Tu primer intento repitió la línea de ayuda. Escríbelo otra vez sin números ni a quién llamar: responde solo a lo que contó.)");
    alerta = leerMarcaCuidado(otra).marcada;
    escrita = !otra.trim() || (daAyuda(otra) && !alerta) ? sinLineaRepetida(limpiar(otra) || limpiar(escrita)) : otra;
  }
  // Peligro por ella misma o por unos niños (dicho, o visto por Sibila): la respuesta tiene que preguntar y decir a dónde
  // acudir ya. Y siempre: ningún número que no sea de un país que ella nombró. Si falla, se rehace una vez y, si vuelve a
  // fallar, va la respuesta fija, que pregunta, dice a dónde acudir y no lleva cifras.
  const suyos = [d.mensaje, ...d.suyos];
  const urgente = alerta || (peligro !== null && peligro !== "violencia");
  const falta = (t: string) => daNumeroAjeno(t, suyos) || (tipo !== "comentario" && urgente && (!daSalida(t) || !/[?？؟]/.test(t)));
  if (escrita && falta(escrita)) {
    const otra = await escribir(urgente ? (peligro ?? "nota") : peligro, `\n(Tu primer intento no sirvió. No escribas ningún número que no esté en la nota.${urgente ? " Hay peligro ahora: haz una pregunta corta sobre si está a salvo, y dile en una frase que llame a emergencias o vaya a urgencias." : ""})`);
    alerta ||= leerMarcaCuidado(otra).marcada;
    escrita = otra && !falta(otra) ? otra : "";
  }
  const texto = limpiar(escrita);
  if (!texto || vendeAlgo(texto, d.mensaje) || /OMITIR|PASAR_A_PERSONA|LECTURA_BASICA|ESCUCHAR/.test(texto)) return { texto: RESPUESTA_CUIDADO[d.idioma], alerta };
  if (tipo === "comentario" && texto.length > 400) return { texto: RESPUESTA_CUIDADO[d.idioma], alerta };
  return { texto, alerta };
}

/**
 * Lo mismo, para los chats que no son de redes. Si las palabras traían la señal, el aviso ya salió (revisarCuidado); si
 * el peligro lo vio Sibila al responder, sale aquí.
 */
export async function textoCuidado(d: PedidoCuidado, aviso: DatosAviso): Promise<string> {
  const { texto, alerta } = await responderCuidado(d);
  if (alerta && !senalDePeligro(d.mensaje)) {
    await avisarPeligro({ ...aviso, peligro: "nota", hilo: hiloDePersona(aviso) }).catch((e) => console.error("[cuidado] aviso:", e instanceof Error ? e.message : e));
  }
  return texto;
}

/**
 * Alguien le cuenta a Sibila algo difícil, sin señales de peligro: ella escucha, sin leer ni vender. Si la IA falla o se
 * coló una invitación, va la respuesta fija en su idioma. `peligro`: al escuchar notó que puede haberlo.
 */
export async function textoEscucha(d: { entrada: string; mensaje: string; idioma: Idioma; funcion: string }): Promise<{ texto: string; peligro: boolean }> {
  const escrita = await generarTexto(d.entrada, instruccionEscucha, { effort: "low", maxTokens: 1500, nivel: "estandar", idioma: d.idioma === "es" ? "auto" : d.idioma, funcion: d.funcion }).catch((e) => {
    console.error("[escucha] respuesta:", e instanceof Error ? e.message : e);
    return "";
  });
  const texto = limpiar(escrita);
  const sirve = texto && !vendeAlgo(texto, d.mensaje) && !daLinea(texto) && !/OMITIR|PASAR_A_PERSONA|LECTURA_BASICA|ESCUCHAR/.test(texto);
  return { texto: sirve ? texto : RESPUESTA_ESCUCHA[d.idioma], peligro: leerMarcaCuidado(escrita).marcada };
}
