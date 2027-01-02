import Link from "next/link";
import type { Lectura } from "@/lib/dal";
import { cuando, figuraDe, filaSegunda, segundaEncendida, zonaActual } from "@/lib/suerte/segunda-servidor";
import { TEXTOS } from "@/lib/suerte/segunda-textos";

/** En /inicio: la segunda parte ya se abrió y la persona todavía no la ha visto. */
export async function AvisoSegunda({ lecturas }: { lecturas: Lectura[] }) {
  const mia = lecturas.map((l) => ({ l, figura: figuraDe(l) })).find((x) => x.figura);
  if (!mia?.figura || !(await segundaEncendida())) return null;
  if (!cuando(mia.l.creado_en, await zonaActual()).abierta || (await filaSegunda(mia.l.id))?.abierta_en) return null;
  return (
    <Link href={`/suerte/segunda/${mia.l.id}`} prefetch={false} lang="es" dir="ltr" className="tarjeta flex flex-wrap items-center justify-between gap-4 border-violeta/50 bg-violeta/10 p-6">
      <div>
        <p className="font-display text-2xl font-semibold text-oro-suave">Ya se ve lo que acompaña a {TEXTOS[mia.figura.familia].figura}</p>
        <p className="mt-1 text-sm text-texto-suave">Es la segunda parte de tu vaso de Año Nuevo. Es gratis.</p>
      </div>
      <span className="boton boton-primario">Leer mi segunda parte</span>
    </Link>
  );
}
