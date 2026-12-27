import { notFound } from "next/navigation";
import { PedirResena } from "@/components/PedirResena";
import { TiendaPlay } from "@/components/TiendaPlay";
import { getIdioma } from "@/lib/i18n/servidor";

/** Solo para ver las piezas en una vista previa. Esta rama no se une a main. */
export default async function Muestra() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const idioma = await getIdioma();
  return (
    <div className="mx-auto max-w-xl space-y-8">
      <TiendaPlay idioma={idioma} lugar="app" />
      <TiendaPlay idioma={idioma} lugar="lectura" />
      <PedirResena />
    </div>
  );
}
