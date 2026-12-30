"use server";

import { redirect } from "next/navigation";
import { crearLectura, manejarError, type EstadoAccion } from "@/lib/lecturas/crear";
import { getIdioma } from "@/lib/i18n/servidor";
import { plantilla } from "@/lib/i18n/formato";
import { zonaHorariaValida } from "@/lib/seguridad";
import { textosVedica } from "@/lib/vedica/textos";
import type { DatosNacimiento } from "@/lib/astro/carta";
import { calcularBoda } from "./calculo";
import { paginaEncendida } from "./estado";
import { textosBoda } from "./textos";
import { edadEn, fechaValida, hoyAdelantado } from "./ventanas";

/** «¿Cuándo me caso?»: calcula los tramos y crea la lectura (cobra sus créditos como cualquier otra). */
export async function accionVivahYog(_prev: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const idioma = await getIdioma();
  if (!(await paginaEncendida("boda", idioma))) redirect("/kundli");
  const e = textosVedica(idioma).errores;
  const t = textosBoda(idioma).boda;
  const v = (campo: string) => String(formData.get(campo) ?? "");
  const horaDesconocida = v("hora_desconocida") === "on";
  const datos: DatosNacimiento = {
    nombre: v("nombre").trim().slice(0, 80),
    fecha: v("fecha"),
    hora: horaDesconocida ? "12:00" : v("hora"),
    horaDesconocida,
    lugar: v("lugar").trim().slice(0, 120),
    latitud: v("latitud") === "" ? NaN : Number(v("latitud")),
    longitud: v("longitud") === "" ? NaN : Number(v("longitud")),
    zonaHoraria: v("zona_horaria"),
  };
  const hoy = hoyAdelantado();
  if (!datos.nombre) return { error: e.nombre };
  if (!fechaValida(datos.fecha) || datos.fecha > hoy) return { error: e.fecha };
  if (edadEn(datos.fecha, hoy) < 18) return { error: t.errorEdad };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(datos.hora)) return { error: e.hora };
  if (!datos.lugar || !(Math.abs(datos.latitud) <= 90) || !(Math.abs(datos.longitud) <= 180) || !zonaHorariaValida(datos.zonaHoraria)) return { error: e.lugar };

  let id: string;
  try {
    id = await crearLectura({ tipo: "vivah_yog", titulo: plantilla(t.tituloLectura, { nombre: datos.nombre }), entrada: datos, resultado: calcularBoda(datos) });
  } catch (x) {
    return manejarError(x);
  }
  redirect(`/lecturas/${id}`);
}
