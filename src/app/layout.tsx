import { IDIOMAS_RTL } from "@/lib/i18n/idiomas";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { Encabezado } from "@/components/Encabezado";
import { PiePagina } from "@/components/PiePagina";
import { ProveedorIdioma } from "@/lib/i18n/cliente";
import { CieloAnimado } from "@/components/CieloAnimado";
import { AsistenteFlotante } from "@/components/AsistenteFlotante";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { creditosVisibles, getPlataforma } from "@/lib/plataforma";
import { META_PIXEL_ID } from "@/lib/marca/medicion";
import { MedicionAnuncios } from "@/components/MedicionAnuncios";
import { ContarVisita } from "@/components/ContarVisita";
import { ContarPagina } from "@/components/ContarPagina";
import { headers } from "next/headers";
import { instalarDesdePlay } from "@/lib/marca/play";
import { BannerInstalar } from "@/components/BannerInstalar";
import { BienvenidaApp } from "@/components/BienvenidaApp";
import { ContarApp } from "@/components/ContarApp";
import { BotonOpinion } from "@/components/BotonOpinion";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: t.meta.tituloPredeterminado, template: "%s · Arcana" },
    description: t.meta.descripcion,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    openGraph: { title: t.meta.tituloPredeterminado, description: t.meta.descripcion, type: "website", siteName: "Arcana" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [idioma, t, plataforma, creditos, h] = await Promise.all([getIdioma(), getT(), getPlataforma(), creditosVisibles(), headers()]);
  // Nunca en la app de Google Play: su ficha de seguridad de datos dice que no se usan para publicidad.
  const pixel = META_PIXEL_ID && plataforma !== "android" ? META_PIXEL_ID : "";
  return (
    <html lang={idioma} dir={IDIOMAS_RTL.includes(idioma) ? "rtl" : "ltr"} data-plataforma={plataforma} data-compras-play={plataforma === "android" && creditos ? "1" : undefined} className={`${inter.variable} ${cormorant.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <ProveedorIdioma idioma={idioma} t={t}>
          <div className="estrellas" aria-hidden />
          <CieloAnimado />
          <Encabezado />
          {plataforma === "web" ? <BannerInstalar play={instalarDesdePlay(h.get("x-vercel-ip-country"), h.get("user-agent"))} /> : <BienvenidaApp />}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
          <PiePagina />
          <AsistenteFlotante />
          {/* En la app (Google Play o instalada): recoger opiniones para mejorar cada versión. */}
          {plataforma !== "web" && <BotonOpinion />}
          {pixel && <MedicionAnuncios pixelId={pixel} textos={t.medicion} />}
        </ProveedorIdioma>
        {/* Visitas anónimas y sin cookies (Vercel Web Analytics). */}
        <Analytics />
        {/* Primera visita de cada navegador, para el embudo: sin cookies ni datos personales. */}
        <ContarVisita />
        {/* Total de páginas abiertas para el tablero en vivo: solo la ruta, sin datos de la persona. */}
        <ContarPagina />
        {/* Instalaciones y primeras aperturas de la app, también sin datos personales. */}
        <ContarApp />
      </body>
    </html>
  );
}
