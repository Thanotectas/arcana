import { imagenSigno } from "@/lib/zodiaco";
import { svgMoneda } from "@/lib/mitades/moneda";
import type { MercadoMitades, Mitad } from "@/lib/mitades/tipos";

/** La moneda partida. Al completarse, las dos mitades se juntan y se enciende la grieta. */
export function Moneda({ a, b, idioma, etiqueta, className = "w-64" }: { a: Mitad | null; b: Mitad | null; idioma: MercadoMitades; etiqueta: string; className?: string }) {
  // El contenido sale de svgMoneda: solo trazos propios, el signo (de una lista fija) y una letra escapada.
  return <svg viewBox="0 0 400 400" role="img" aria-label={etiqueta} className={`mx-auto max-w-full overflow-visible ${className}`} dangerouslySetInnerHTML={{ __html: svgMoneda({ a, b, idioma, imagen: imagenSigno }) }} />;
}
