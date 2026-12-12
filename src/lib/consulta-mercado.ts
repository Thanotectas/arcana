import { headers } from "next/headers";
import { getIdioma } from "@/lib/i18n/servidor";
import { mercadoConsulta, type Mercado } from "@/lib/consulta-tarifas";
import { factorPais } from "@/lib/pagos/paridad";

/** Mercado de la persona en esta petición (país de Vercel; si no hay, el idioma de la página). Solo en el servidor. */
export async function mercadoActual(): Promise<Mercado> {
  const [h, idioma] = await Promise.all([headers(), getIdioma()]);
  return mercadoConsulta(h.get("x-vercel-ip-country"), idioma);
}

/** Mercado y factor de precio del país de la persona en esta petición (el factor da el valor de su crédito). Solo en el servidor. */
export async function mercadoYFactor(): Promise<{ mercado: Mercado; factor: number }> {
  const [h, idioma] = await Promise.all([headers(), getIdioma()]);
  const pais = h.get("x-vercel-ip-country");
  return { mercado: mercadoConsulta(pais, idioma), factor: factorPais(pais) };
}
