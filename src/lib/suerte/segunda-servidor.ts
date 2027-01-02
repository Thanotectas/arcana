import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Lectura } from "@/lib/dal";
import { separarSuerte } from "./anexo";
import { esSuerte, fechaEn, type ResultadoSuerte } from "./oferta";
import { AJUSTE_SEGUNDA, AJUSTE_SEGUNDA_CORREO, conMediaLuna, diaEnPalabras, diaSegunda, diasEntre, familiaDe, figuraPrincipal, type FilaSegunda } from "./segunda";
import type { Familia } from "./segunda-textos";

const ajustesSegunda = cache(async () => {
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("clave, valor").in("clave", [AJUSTE_SEGUNDA, AJUSTE_SEGUNDA_CORREO]);
  if (error) console.error("[segunda]", error.message);
  return new Map((data ?? []).map((a) => [a.clave, a.valor]));
});

/** ¿Se ve la segunda parte? Sin la fila de ajustes solo la ven las cuentas ilimitadas. */
export const segundaEncendida = async () => (await ajustesSegunda()).get(AJUSTE_SEGUNDA) === "1";
/** ¿Sale el correo del día? Interruptor aparte: nada se envía por encender la página. */
export const segundaCorreoEncendido = async () => (await segundaEncendida()) && (await ajustesSegunda()).get(AJUSTE_SEGUNDA_CORREO) === "1";

/** Si la lectura se quedó sin espacio en medio del anexo, lo cierra en la última figura completa: esa foto sí se leyó. */
export function cerrarAnexo(texto: string) {
  const i = texto.lastIndexOf("```json");
  if (i < 0 || texto.indexOf("```", i + 7) >= 0) return texto;
  const fin = texto.lastIndexOf("}");
  return fin > i && !/\]\s*\}$/.test(texto.slice(0, fin + 1)) ? `${texto.slice(0, fin + 1)}]}\n\`\`\`` : texto;
}

/** Qué figura le toca a una lectura; null si su foto no se pudo leer. */
export function figuraDe(l: Pick<Lectura, "tipo" | "entrada" | "resultado" | "interpretacion" | "estado">): { familia: Familia; nombre: string | null } | null {
  if (!esSuerte(l)) return null;
  // Si ya se abrió la completa, la primera parte quedó guardada aparte: manda esa, que es la que la persona leyó primero.
  const muestra = (l.resultado as ResultadoSuerte | null)?.muestra;
  if (!muestra && l.estado !== "lista") return null;
  const { marcas, legible } = separarSuerte(cerrarAnexo(muestra ?? l.interpretacion ?? ""));
  if (!legible) return null;
  const principal = figuraPrincipal(marcas);
  return { familia: familiaDe(principal), nombre: principal?.nombre ?? null };
}

export async function filaSegunda(lectura: string): Promise<FilaSegunda | null> {
  const { data, error } = await getSupabaseAdmin().from("suerte_segunda").select("*").eq("lectura_id", lectura).maybeSingle();
  if (error) console.error("[segunda] fila", error.message);
  return (data as FilaSegunda | null) ?? null;
}

/** Cuándo se abre, en la hora del lugar desde donde se conecta la persona. */
export function cuando(creado: string, zona: string, ahora = new Date()) {
  const dia = diaSegunda(fechaEn(zona, new Date(creado)) ?? creado.slice(0, 10));
  const hoy = fechaEn(zona, ahora) ?? ahora.toISOString().slice(0, 10);
  return { dia, texto: diaEnPalabras(dia), abierta: hoy >= dia, faltan: Math.max(0, diasEntre(hoy, dia)), mediaLuna: conMediaLuna(dia) };
}

export const zonaActual = async () => (await headers()).get("x-vercel-ip-timezone") ?? "America/Bogota";

/** Anota la primera vez que la persona volvió a ver su segunda parte. Es lo que se mide. */
export async function anotarVuelta(l: Pick<Lectura, "id" | "usuario_id">, fila: FilaSegunda | null, via: FilaSegunda["via"]) {
  if (fila?.abierta_en) return;
  const { error } = await getSupabaseAdmin().from("suerte_segunda").upsert({ lectura_id: l.id, usuario_id: l.usuario_id, abierta_en: new Date().toISOString(), via }, { onConflict: "lectura_id" });
  if (error) console.error("[segunda] vuelta", error.message);
}

/** Para Google Calendar: 15 minutos a las 9 de la mañana de ese día, en la hora de la persona. */
export function enlacesCalendario(id: string, dia: string) {
  const d = dia.replace(/-/g, "");
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: "Ver qué acompaña a mi figura", dates: `${d}T090000/${d}T091500`, details: `La segunda parte de mi vaso de Año Nuevo: https://miarcana.com/suerte/segunda/${id}?de=calendario` })}`;
  return { google, otro: `/suerte/segunda/${id}/recordatorio` };
}
