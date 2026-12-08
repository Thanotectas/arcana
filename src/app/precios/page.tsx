import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { comprasVisibles } from "@/lib/plataforma";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { plantilla } from "@/lib/i18n/formato";
import { PAQUETES, PAQUETE_CIRCULO, PAQUETE_PRUEBA, formatoCOP, formatoUSD, type Paquete } from "@/lib/creditos";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { MONEDA_LOCAL_GRANDE, PAIS_MONEDA, formatoMonedaLocal, tasasDelDia } from "@/lib/monedas";
import { catalogoConTextos } from "@/lib/catalogo";
import { IconoCatalogo } from "@/components/IconoCatalogo";
import { TEXTOS_LEGALES_EXTRA } from "@/lib/legal/textos";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_LEGALES_EXTRA[idioma].precios;
  return { title: t.meta.titulo, description: t.meta.descripcion, alternates: alternativas("/precios", idioma) };
}

/**
 * Precios públicos (sin cuenta): los paquetes, el Círculo, lo que cuesta cada lectura y lo gratis. En Colombia el
 * precio principal va en pesos; fuera, en dólares ajustados al país (el mismo que cobra PayPal).
 */
export default async function Precios() {
  // En la app de Google Play no se muestran precios de pago externo (política de facturación de Play).
  if (!(await comprasVisibles())) redirect("/creditos");
  const [t0, idioma, h, tasas] = await Promise.all([getT(), getIdioma(), headers(), tasasDelDia()]);
  const t = TEXTOS_LEGALES_EXTRA[idioma].precios;
  const pais = h.get("x-vercel-ip-country") ?? "CO";
  const enPesos = pais === "CO";
  // India, el Golfo, Egipto, Jordania, Indonesia: el precio grande en su moneda (≈ ₹88) y debajo lo que cobra PayPal.
  const monedaLocal = PAIS_MONEDA[pais.toUpperCase()];
  const tasaLocal = monedaLocal && MONEDA_LOCAL_GRANDE[monedaLocal] ? tasas.porUSD[monedaLocal] : undefined;
  const dolares = (p: Paquete) => `${formatoUSD(precioUSDPara(p.precioUSDCentavos, pais))} USD`;
  const precio = (p: Paquete) =>
    enPesos ? formatoCOP(p.precioCOP) : tasaLocal ? `≈ ${formatoMonedaLocal((precioUSDPara(p.precioUSDCentavos, pais) / 100) * tasaLocal, monedaLocal)}` : dolares(p);
  const otro = (p: Paquete) => (enPesos ? `≈ ${formatoUSD(p.precioUSDCentavos)} USD` : tasaLocal ? `${dolares(p)} · PayPal` : `≈ ${formatoCOP(p.precioCOP)} COP`);
  const porCredito = (p: Paquete) => (enPesos ? formatoCOP(Math.round(p.precioCOP / p.creditos)) : formatoUSD(Math.round(precioUSDPara(p.precioUSDCentavos, pais) / p.creditos)));
  const lecturas = catalogoConTextos(t0, { conCuenta: true, idioma }).filter((i) => (i.costo ?? 0) > 0).sort((a, b) => (a.costo ?? 0) - (b.costo ?? 0));
  // El de prueba solo se muestra si de verdad sale más barato que el Inicial (con el ajuste por país pueden igualarse).
  const usd = (p: Paquete) => (enPesos ? p.precioCOP : precioUSDPara(p.precioUSDCentavos, pais));
  const paquetes = usd(PAQUETE_PRUEBA) < usd(PAQUETES[0]) ? [PAQUETE_PRUEBA, ...PAQUETES] : PAQUETES;
  const nombres = t0.creditos.paquetes as Record<string, { nombre: string }>;
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="text-center">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">{t.paquetesTitulo}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {paquetes.map((p) => (
            <div key={p.id} className={`tarjeta flex flex-col p-5 ${p.destacado ? "border-oro/60" : ""}`}>
              <p className="font-display text-xl">{nombres[p.id]?.nombre ?? p.nombre}</p>
              <p className="mt-1 text-sm text-texto-suave">{plantilla(t.creditos, { n: p.creditos })}</p>
              <p className="mt-3 font-display text-3xl text-oro-suave [font-variant-numeric:lining-nums]">{precio(p)}</p>
              <p className="text-xs text-texto-suave [font-variant-numeric:lining-nums]">{otro(p)}</p>
              <p className="mt-2 text-xs text-texto-suave [font-variant-numeric:lining-nums]">{plantilla(t.porCredito, { precio: porCredito(p) })}</p>
            </div>
          ))}
        </div>
        <div className="tarjeta border-oro/40 bg-oro/5 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-2xl">{t.circuloTitulo}</p>
            <p className="font-display text-2xl text-oro-suave [font-variant-numeric:lining-nums]">{precio(PAQUETE_CIRCULO)}</p>
          </div>
          <p className="mt-1 text-texto-suave">{t.circuloTexto}</p>
        </div>
        <p className="text-sm text-texto-suave">{t.sinSuscripcion}</p>
        <div className="text-center">
          <Link href="/creditos" className="boton boton-primario">{t.comprar}</Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl">{t.costosTitulo}</h2>
        <p className="text-sm text-texto-suave">{t.costosIntro}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {lecturas.map((i) => (
            <li key={i.href} className="flex items-center gap-3 rounded-xl border border-borde px-3 py-2">
              <IconoCatalogo clave={i.clave} className="h-5 w-5 shrink-0 text-oro-suave" />
              <Link href={i.href} className="min-w-0 flex-1 truncate hover:text-oro-suave">{i.nombre}</Link>
              <span className="shrink-0 text-sm text-texto-suave [font-variant-numeric:lining-nums]">{plantilla(t.credito, { n: i.costo ?? 0 })}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="tarjeta p-5">
        <h2 className="font-display text-2xl">{t.gratisTitulo}</h2>
        <p className="mt-1 text-texto-suave">{t.gratisTexto}</p>
      </section>

      <section className="space-y-4">
        {t.comoPagas.map((s) => (
          <div key={s.titulo}>
            <h2 className="font-display text-xl">{s.titulo}</h2>
            <p className="mt-1 text-texto-suave">{s.texto}</p>
          </div>
        ))}
        <p className="flex flex-wrap gap-4 text-sm">
          <Link href="/reembolsos" className="text-oro-suave underline">{t.enlaces.reembolsos}</Link>
          <Link href="/terminos" className="text-oro-suave underline">{t.enlaces.terminos}</Link>
        </p>
      </section>
    </div>
  );
}
