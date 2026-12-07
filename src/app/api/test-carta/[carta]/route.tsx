import type { NextRequest } from "next/server";
import { imagenTarjeta } from "@/lib/marca/tarjeta";
import { cartaComoDataUri } from "@/lib/marca/imagenes";
import { cartaPorId } from "@/lib/tarot/deck";
import { nombreCarta } from "@/lib/juego/cartas-idiomas";
import { esIdioma } from "@/lib/i18n/idiomas";
import { textosTest } from "@/lib/seo/test-carta-textos";

/**
 * Imagen del resultado del test «¿Qué carta del tarot eres?».
 * ?formato=historia → 1080×1920 (historias y estados); si no, 1080×1350. ?idioma=ar|en|hi… (sin él, español).
 * El texto sale del resultado guardado, nunca de la URL.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ carta: string }> }) {
  const { carta } = await params;
  const c = cartaPorId(carta);
  const pedido = request.nextUrl.searchParams.get("idioma");
  const idioma = esIdioma(pedido) ? pedido : "es";
  const { ui, resultados } = textosTest(idioma);
  const r = resultados[carta];
  if (!c || !r) return new Response("No encontrada", { status: 404 });
  const nombre = nombreCarta(c, idioma);
  const ilustracion = await cartaComoDataUri("rider", c.id);
  const historia = request.nextUrl.searchParams.get("formato") === "historia";
  const imagen = await imagenTarjeta({
    etiqueta: ui.imagenEtiqueta,
    titulo: ui.imagenTitulo.replace("{carta}", nombre),
    simbolos: ["✦"],
    imagenes: ilustracion ? [ilustracion] : undefined,
    extracto: r.esencia,
    enlace: "miarcana.com/que-carta-eres",
    pie: ui.imagenPie,
    formato: historia ? "historia" : "publicacion",
    escritura: idioma === "ar" || idioma === "hi" ? idioma : undefined,
  });
  imagen.headers.set("Cache-Control", "public, max-age=604800, immutable");
  if (historia) imagen.headers.set("Content-Disposition", `inline; filename="arcana-${c.id}-${idioma}.png"`);
  return imagen;
}
