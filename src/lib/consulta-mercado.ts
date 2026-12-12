import { headers } from "next/headers";
import { getIdioma } from "@/lib/i18n/servidor";
import { mercadoConsulta, type Mercado } from "@/lib/consulta-tarifas";

/** Mercado de la persona en esta petición (país de Vercel; si no hay, el idioma de la página). Solo en el servidor. */
export async function mercadoActual(): Promise<Mercado> {
  const [h, idioma] = await Promise.all([headers(), getIdioma()]);
  return mercadoConsulta(h.get("x-vercel-ip-country"), idioma);
}
