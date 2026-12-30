"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUsuarioOpcional } from "@/lib/dal";
import { paisValido } from "@/lib/embudo/visitas";
import { COOKIE_IDIOMA } from "@/lib/i18n/idiomas";
import { rutaIdioma } from "@/lib/i18n/rutas";
import { borrarPar, completarPar, crearPar, leerPar, marcarPar, nuevoCodigo } from "./almacen";
import { calcularMitad, type ErrorMitad } from "./calculo";
import { ladoPropio, leerIdentidad, mirarComo, personaActual } from "./identidad";
import { mitadesEncendidas } from "./interruptor";
import { mercadoMitades, relacionValida, rutaPar, type Lado, type MercadoMitades } from "./tipos";

export interface EstadoMitades {
  error?: ErrorMitad | "tope" | "general";
}

/** Hoy en la zona más adelantada: nadie que ya cumplió 18 en su país queda fuera por la hora del servidor. */
const hoy = () => new Date(Date.now() + 14 * 3_600_000).toISOString().slice(0, 10);

/** La fecha llega en tres listas (día, mes, año). */
function fechaDe(f: FormData) {
  const n = (k: string, largo: number) => String(f.get(k) ?? "").replace(/\D/g, "").padStart(largo, "0");
  return `${n("anio", 4)}-${n("mes", 2)}-${n("dia", 2)}`;
}

const paisDeLaVisita = async () => paisValido((await headers()).get("x-vercel-ip-country"));

/** La primera persona abre su mitad: se crea el par y se le muestra en su enlace. */
export async function accionCrear(_prev: EstadoMitades, f: FormData): Promise<EstadoMitades> {
  const idioma = mercadoMitades(f.get("idioma"));
  const relacion = relacionValida(f.get("relacion"));
  if (!idioma || !relacion || !(await mitadesEncendidas(idioma))) return { error: "general" };
  const r = calcularMitad(idioma, { nombre: f.get("nombre"), fecha: fechaDe(f) }, hoy());
  if ("error" in r) return { error: r.error };
  const codigo = nuevoCodigo();
  const [personaA, usuario, pais] = await Promise.all([personaActual(), getUsuarioOpcional(), paisDeLaVisita()]);
  if (!(await crearPar({ codigo, idioma, relacion, a: r.mitad, personaA, usuarioA: usuario?.id ?? null, desde: null, pais }))) return { error: "tope" };
  redirect(rutaPar(codigo, idioma));
}

/** La segunda persona pone sus propios datos y se abre la lectura de los dos. */
export async function accionCompletar(codigo: string, _prev: EstadoMitades, f: FormData): Promise<EstadoMitades> {
  const par = await leerPar(codigo);
  if (!par || !(await mitadesEncendidas(par.idioma))) return { error: "general" };
  if (!par.b) {
    const r = calcularMitad(par.idioma, { nombre: f.get("nombre"), fecha: fechaDe(f) }, hoy());
    if ("error" in r) return { error: r.error };
    const [persona, usuario] = await Promise.all([personaActual(), getUsuarioOpcional()]);
    // Quien creó el par no puede ponerle datos a la otra persona desde su mismo navegador.
    if (persona === par.personaA) return { error: "general" };
    await completarPar(codigo, r.mitad, persona, usuario?.id ?? null);
  }
  redirect(rutaPar(codigo, par.idioma));
}

/** «¿Y con quién más?»: la misma mitad, otro enlace, sin volver a escribir nada. */
export async function accionRepetir(codigo: string, _prev: EstadoMitades, f: FormData): Promise<EstadoMitades> {
  const par = await leerPar(codigo);
  const relacion = relacionValida(f.get("relacion"));
  if (!par || !relacion || !(await mitadesEncendidas(par.idioma))) return { error: "general" };
  const [identidad, usuario, pais] = await Promise.all([leerIdentidad(), getUsuarioOpcional(), paisDeLaVisita()]);
  const lado = ladoPropio(par, identidad.persona, usuario?.id ?? null) ?? identidad.vistas[codigo];
  const mitad = lado === "a" ? par.a : lado === "b" ? par.b : null;
  if (!mitad) return { error: "general" };
  const nuevo = nuevoCodigo();
  if (!(await crearPar({ codigo: nuevo, idioma: par.idioma, relacion, a: mitad, personaA: await personaActual(), usuarioA: usuario?.id ?? null, desde: codigo, pais }))) return { error: "tope" };
  redirect(rutaPar(nuevo, par.idioma));
}

/** «Soy Laura»: el enlace se abrió en otro navegador que el de siempre. Solo cambia lo que se ve. */
export async function accionSoy(codigo: string, lado: Lado | null) {
  const par = await leerPar(codigo);
  if (!par || (lado === "b" && !par.b)) return;
  await mirarComo(codigo, lado);
  redirect(rutaPar(codigo, par.idioma));
}

/** Pasos del recorrido que solo ve el navegador. Los robots que arman la vista previa del enlace no ejecutan esto. */
export async function accionMarcar(codigo: string, paso: "compartido" | "abierto") {
  const par = await leerPar(codigo);
  if (!par) return;
  const { persona, vistas } = await leerIdentidad();
  const esA = persona === par.personaA || vistas[codigo] === "a";
  if (paso === "compartido" ? esA : !esA) await marcarPar(codigo, paso === "compartido" ? "compartido_en" : "abierto_en");
}

/** Cualquiera de los dos puede borrarla, desde el navegador donde puso sus datos o con su cuenta. */
export async function accionBorrar(codigo: string) {
  const par = await leerPar(codigo);
  if (!par) return;
  const [{ persona }, usuario] = await Promise.all([leerIdentidad(), getUsuarioOpcional()]);
  if (!ladoPropio(par, persona, usuario?.id ?? null)) return;
  await borrarPar(codigo);
  redirect(rutaPar("", par.idioma).replace(/\/m\/$/, "/mitades"));
}

/** Quien tiene la página en un idioma sin «Dos mitades» elige uno de los que sí la tienen. */
export async function accionIdioma(idioma: MercadoMitades) {
  const m = await mitadesEncendidas(idioma);
  if (!m) return;
  (await cookies()).set(COOKIE_IDIOMA, m, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  redirect(rutaIdioma("/mitades", m));
}
