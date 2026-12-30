import type { Metadata } from "next";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { redirect } from "next/navigation";
import { suerteEncendida } from "@/lib/suerte/servidor";
import { PaginaFotoOraculo } from "@/components/PaginaFotoOraculo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { alternates: alternativas("/huevo", await getIdioma()), title: t.huevo.titulo, description: t.huevo.intro };
}

// ?anio=1 (los videos de Año Nuevo): llega con «Es mi huevo de Año Nuevo» ya marcado. En español, con /suerte encendida, ese huevo se lee allá
// (es otra lectura y no la cubren los créditos); esta página se queda con la limpia, igual que siempre.
export default async function PaginaHuevo({ searchParams }: { searchParams: Promise<{ anio?: string }> }) {
  const { anio } = await searchParams;
  const suerte = (await getIdioma()) === "es" && (await suerteEncendida());
  if (suerte && anio === "1") redirect("/suerte");
  return <PaginaFotoOraculo tipo="huevo" anio={anio === "1"} suerte={suerte} />;
}
