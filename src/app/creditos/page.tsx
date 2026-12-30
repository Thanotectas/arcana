import { registrarEventoCompra } from "@/lib/eventos-compra";
import { ComprasPlay } from "@/components/ComprasPlay";
import { PRODUCTO_SUELTA_PLAY, PRODUCTOS_PLAY, playConfigurado } from "@/lib/pagos/play";
import { ofrecerPlay } from "@/lib/marca/play";
import { EnlacePlay } from "@/components/EnlacePlay";
import { codigoPromo, promoActiva } from "@/lib/promo";
import { FIN_PROMO_DICIEMBRE, PROMO_DICIEMBRE, TEXTOS_PROMO_DICIEMBRE, descontarCOP, descontarUSD, tieneDescuentoDiciembre } from "@/lib/promo-diciembre";
import { BadgePercent } from "lucide-react";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { requerirUsuario, getPerfil, getHaComprado, circuloActivo } from "@/lib/dal";
import { Gift, ShieldCheck, Lock, Sparkles, Sunrise } from "lucide-react";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { PAQUETES, PAQUETE_CIRCULO, PAQUETE_PRUEBA, PAQUETE_SUELTA, OFERTA_FUNDADORES, CIRCULO, COSTOS, formatoCOP, formatoUSD, BONO_PRIMERA_COMPRA, precioCirculoPorDia, type TipoLectura } from "@/lib/creditos";
import { estadoOfertaFundadores } from "@/lib/pagos/fundadores";
import { CuentaRegresiva } from "@/components/CuentaRegresiva";
import { Coffee, Timer } from "lucide-react";
import { accionComprar, accionComprarInternacional, accionCompraSuelta } from "@/lib/pagos/acciones";
import { ofertaSuelta, sueltaEnApp } from "@/lib/pagos/suelta";
import { estrellaEn, TEXTOS_SUELTA } from "@/lib/pagos/suelta-textos";
import { pagoInternacionalDisponible } from "@/lib/pagos/internacional";
import { headers } from "next/headers";
import Link from "next/link";
import { pagosConfigurados } from "@/lib/pagos/bold";
import { Aviso } from "@/components/Aviso";
import { BotonEnviar } from "@/components/BotonEnviar";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { fechaLarga, plantilla } from "@/lib/i18n/formato";
import { comprasVisibles } from "@/lib/plataforma";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { COOKIE_CODIGO, normalizarCodigo, validarCodigo } from "@/lib/pagos/codigos";
import { Ticket } from "lucide-react";
import { tasasDelDia } from "@/lib/monedas";
import { PrecioDolares, PrecioPrincipal, ProveedorMoneda, SelectorMoneda, TextoTresMonedas } from "@/components/PreciosLocales";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.creditos.seccion };
}

export default async function PaginaCreditos({ searchParams }: { searchParams: Promise<{ error?: string; moneda?: string; codigo?: string }> }) {
  const usuario = await requerirUsuario();
  const [{ error, moneda, codigo: codigoUrl }, perfil, t, haComprado, idioma, h, oferta, jar, tasas] = await Promise.all([searchParams, getPerfil(), getT(), getHaComprado(), getIdioma(), headers(), estadoOfertaFundadores(), cookies(), tasasDelDia()]);
  // Código de oferta: de la URL (?codigo=) o de la cookie del enlace corto /c/CODIGO.
  // Durante la promoción (Black Friday / viernes blanco), su código se aplica solo si no hay otro.
  const textoCodigo = normalizarCodigo(codigoUrl) || jar.get(COOKIE_CODIGO)?.value || (promoActiva() ? codigoPromo(idioma) : "");
  const codigo = textoCodigo ? await validarCodigo(getSupabaseAdmin(), textoCodigo) : null;
  // Fuera de Colombia (país según Vercel) se cobra en dólares con PayPal (o Lemon Squeezy si se reactiva); la persona puede cambiar con el enlace.
  const pais = h.get("x-vercel-ip-country") ?? "CO";
  const internacionalDisponible = pagoInternacionalDisponible(usuario.email);
  // Sin pago en dólares activo (sin claves de PayPal), todos ven pesos, aunque llegue ?moneda=usd.
  const internacional = internacionalDisponible && (moneda === "usd" || (moneda !== "cop" && pais !== "CO"));
  const accion = internacional ? accionComprarInternacional : accionComprar;
  // Fuera de Colombia se paga en pesos con Bold (acepta Visa y Mastercard extranjeras): se muestra el aproximado en dólares.
  const fuera = !internacional && pais !== "CO";
  // En pesos, debajo de cada precio va el aproximado en la moneda que elija la persona (o la de su país).
  // Fuera de Colombia el precio grande va en dólares (lo que entiende cualquier visitante) y debajo lo que se cobra en pesos.
  // En dólares, el precio va ajustado al país (paridad de poder adquisitivo: India, Indonesia, África, Turquía…).
  // Promoción de diciembre: −20 % para cuentas creadas antes del 1 de diciembre (la orden se crea con el mismo precio).
  const descuento = tieneDescuentoDiciembre(usuario.created_at);
  const usdBase = (centavos: number) => precioUSDPara(centavos, pais);
  const usd = (centavos: number) => (descuento ? descontarUSD(usdBase(centavos)) : usdBase(centavos));
  const cop = (pesos: number) => (descuento ? descontarCOP(pesos) : pesos);
  const precio = (p: { precioCOP: number; precioUSDCentavos: number }) =>
    internacional ? <PrecioDolares usdCentavos={usd(p.precioUSDCentavos)} /> : <PrecioPrincipal cop={cop(p.precioCOP)} usdCentavos={usd(p.precioUSDCentavos)} />;
  const precioAntes = (p: { precioCOP: number; precioUSDCentavos: number }) =>
    internacional ? <PrecioDolares usdCentavos={usdBase(p.precioUSDCentavos)} /> : <PrecioPrincipal cop={p.precioCOP} usdCentavos={usdBase(p.precioUSDCentavos)} />;
  const textoPromo = TEXTOS_PROMO_DICIEMBRE[idioma] ?? TEXTOS_PROMO_DICIEMBRE.es;
  // Lectura suelta (prueba, solo primera compra): va arriba de los paquetes. La tarjeta de «1 crédito» sigue debajo: las redes anuncian su precio.
  const suelta = await ofertaSuelta();
  const textosSuelta = TEXTOS_SUELTA[idioma] ?? TEXTOS_SUELTA.es;
  const estrella = estrellaEn(idioma, "/creditos");
  await registrarEventoCompra("vio_paquetes", { paquete: suelta ? PAQUETE_SUELTA.id : undefined });
  const miembro = circuloActivo(perfil);
  if (!(await comprasVisibles())) {
    // En la app de Google Play: con la facturación de Play activa (GOOGLE_PLAY_CUENTA), los paquetes se compran con Google.
    const nombresPaquetes = t.creditos.paquetes as Record<string, { nombre: string }>;
    const paquetesPlay = Object.entries(PRODUCTOS_PLAY).flatMap(([sku, id]) => {
      const p = PAQUETES.find((x) => x.id === id);
      return p ? [{ sku, creditos: p.creditos, nombre: nombresPaquetes[p.id]?.nombre ?? p.nombre }] : [];
    });
    const textos = estrella ?? textosSuelta;
    const sueltaPlay = (await sueltaEnApp())
      ? { sku: PRODUCTO_SUELTA_PLAY, inicial: paquetesPlay[0].sku, nombre: textos.nombre, texto: `${textos.texto} ${textosSuelta.nota}`, comprar: textosSuelta.comprar }
      : null;
    return (
      <div className="mx-auto max-w-3xl space-y-6 text-center">
        <h1 className="font-display text-4xl font-semibold">{t.creditos.seccion}</h1>
        <p className="text-texto-suave">{perfil?.ilimitado ? t.comun.tuCuentaIlimitada : plantilla(t.creditos.tienes, { n: perfil?.creditos ?? 0 })}</p>
        {playConfigurado() ? <ComprasPlay paquetes={paquetesPlay} suelta={sueltaPlay} /> : <Aviso tipo="info">{t.creditos.noDisponibleApp}</Aviso>}
      </div>
    );
  }
  const precioAstral = internacional || fuera
    ? formatoUSD(Math.round((usd(PAQUETES[1].precioUSDCentavos) / PAQUETES[1].creditos) * COSTOS.carta_astral))
    : formatoCOP(Math.round((cop(PAQUETES[1].precioCOP) / PAQUETES[1].creditos) * COSTOS.carta_astral));
  const configurado = internacional ? internacionalDisponible : pagosConfigurados();
  const errores = t.creditos.errores as Record<string, string>;
  const precioBase = PAQUETES[0].precioCOP / PAQUETES[0].creditos;

  return (
    <ProveedorMoneda porUSD={tasas.porUSD} pais={pais}>
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.creditos.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.creditos.titulo}</h1>
        <p className="mt-2 text-texto-suave">
          {perfil?.ilimitado ? t.comun.tuCuentaIlimitada : plantilla(t.creditos.tienes, { n: perfil?.creditos ?? 0 })} {t.creditos.intro}
        </p>
      </div>

      {error && <Aviso>{errores[error] ?? t.creditos.errores.generico}</Aviso>}
      {descuento && (
        <div className="tarjeta aparecer flex items-center gap-4 border-oro/60 bg-gradient-to-r from-oro/15 via-oro/5 to-violeta/10 p-5">
          <BadgePercent className="h-9 w-9 shrink-0 text-oro" aria-hidden />
          <div>
            <p className="font-display text-2xl text-oro-suave">{textoPromo.titulo}</p>
            <p className="text-sm text-texto-suave">
              {textoPromo.texto} · <CuentaRegresiva hasta={FIN_PROMO_DICIEMBRE} plantillaDias={t.creditos.fundadores.terminaDias} plantillaHoras={t.creditos.fundadores.terminaHoras} />
            </p>
          </div>
        </div>
      )}
      {!haComprado && !perfil?.ilimitado && (
        <div className="tarjeta aparecer flex items-center gap-4 border-oro/50 bg-oro/5 p-5">
          <Gift className="h-8 w-8 shrink-0 text-oro" aria-hidden />
          <div>
            <p className="font-display text-2xl text-oro-suave">{plantilla(t.persuasion.bonoPrimera, { n: BONO_PRIMERA_COMPRA })}</p>
            <p className="text-sm text-texto-suave">{t.persuasion.bonoPrimeraDetalle}</p>
          </div>
        </div>
      )}
      <p className="text-center text-sm text-texto-suave">{plantilla(internacional || fuera ? t.persuasion.anclaAstralUSD : t.persuasion.anclaAstral, { precio: precioAstral })}</p>
      {!configurado && <Aviso tipo="info">{internacional ? t.creditos.internacional.sinConfigurar : t.creditos.sinConfigurar}</Aviso>}
      <p className="text-center text-sm text-texto-suave">
        {internacional ? t.creditos.internacional.nota : fuera ? t.creditos.internacional.notaPesos : null}{" "}
        {internacional ? (
          <Link href="/creditos?moneda=cop" className="text-oro-suave underline">{t.creditos.internacional.enlaceColombia}</Link>
        ) : internacionalDisponible ? (
          <Link href="/creditos?moneda=usd" className="text-oro-suave underline">{t.creditos.internacional.enlaceFuera}</Link>
        ) : null}
      </p>

      {/* PayPal falla mucho en Egipto y otros países: la app de Google Play cobra con tarjeta, saldo de Play u operador. */}
      {internacional && playConfigurado() && ofrecerPlay(pais, h.get("user-agent")) && (
        <div className="tarjeta flex flex-wrap items-center gap-4 border-violeta/40 p-4">
          <p className="flex-1 text-sm text-texto-suave">{t.creditos.internacional.playAlternativa}</p>
          <EnlacePlay boton="creditos" nuevaPestana className="boton boton-secundario px-4 py-2 text-sm">
            {t.creditos.internacional.playBoton}
          </EnlacePlay>
        </div>
      )}

      <SelectorMoneda etiqueta={t.creditos.monedaLocal.etiqueta} nota={internacional ? t.creditos.monedaLocal.notaUSD : t.creditos.monedaLocal.nota} idioma={idioma} />

      <form method="get" action="/creditos" className={`tarjeta flex flex-wrap items-center gap-3 p-4 ${codigo?.valido ? "border-oro/50" : ""}`}>
        {moneda && <input type="hidden" name="moneda" value={moneda} />}
        <Ticket className="h-6 w-6 shrink-0 text-oro" aria-hidden />
        {codigo?.valido ? (
          <p className="flex-1 text-sm">
            <span className="font-semibold text-oro-suave">{plantilla(t.creditos.codigo.activo, { codigo: codigo.codigo, n: codigo.creditosExtra })}</span> {t.creditos.codigo.activoTexto}
          </p>
        ) : (
          <>
            <label className="flex-1 text-sm text-texto-suave" htmlFor="codigo">
              {t.creditos.codigo.pregunta}
              {codigo && !codigo.valido && <span className="block text-peligro">{(t.creditos.codigo.errores as Record<string, string>)[codigo.motivo ?? "no_existe"]}</span>}
            </label>
            <input id="codigo" name="codigo" defaultValue={codigo && !codigo.valido ? codigo.codigo : ""} maxLength={24} placeholder={t.creditos.codigo.placeholder} className="campo w-40 uppercase" />
            <button type="submit" className="boton boton-secundario px-4 py-2 text-sm">{t.creditos.codigo.boton}</button>
          </>
        )}
      </form>

      {suelta && (
        <form action={accionCompraSuelta} className="tarjeta aparecer flex flex-wrap items-center justify-between gap-4 border-oro/60 bg-gradient-to-r from-oro/15 via-oro/5 to-violeta/10 p-5">
          <input type="hidden" name="via" value="pagina" />
          {estrella && <input type="hidden" name="ruta" value={estrella.ruta} />}
          {internacional && <input type="hidden" name="moneda" value="usd" />}
          {codigo?.valido && <input type="hidden" name="codigo" value={codigo.codigo} />}
          <div className="flex max-w-xl items-center gap-4">
            <Sparkles className="h-8 w-8 shrink-0 text-oro" aria-hidden />
            <div>
              <p className="font-display text-2xl text-oro-suave">{(estrella ?? textosSuelta).nombre}</p>
              <p className="text-sm text-texto-suave">{(estrella ?? textosSuelta).texto} {textosSuelta.nota}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-2xl font-semibold text-oro-suave">{precio(PAQUETE_SUELTA)}</p>
            <BotonEnviar className="boton boton-primario px-4 py-2 text-sm" cargando={t.creditos.preparando}>{textosSuelta.comprar}</BotonEnviar>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {PAQUETES.map((p) => {
          const textos = t.creditos.paquetes[p.id as keyof typeof t.creditos.paquetes];
          const porCredito = cop(p.precioCOP) / p.creditos;
          const ahorro = Math.round((1 - porCredito / precioBase) * 100);
          return (
            <form key={p.id} action={accion} className={`tarjeta tarjeta-modulo flex flex-col p-6 ${p.destacado ? "border-oro/50 shadow-[0_0_40px_rgba(217,180,90,0.12)]" : ""}`}>
              <input type="hidden" name="paquete" value={p.id} />
              {codigo?.valido && <input type="hidden" name="codigo" value={codigo.codigo} />}
              {codigo?.valido && <p className="mb-1 text-xs font-semibold text-oro-suave">{plantilla(t.creditos.codigo.enPaquete, { n: codigo.creditosExtra })}</p>}
              <div className="flex items-center justify-between">
                {p.destacado ? <span className="text-xs uppercase tracking-widest text-oro">{t.portada.masElegido}</span> : <span />}
                {ahorro > 0 && <span className="rounded-full bg-exito/15 px-2 py-0.5 text-xs text-exito">{plantilla(t.creditos.ahorro, { pct: ahorro })}</span>}
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold">{textos?.nombre ?? p.nombre}</h2>
              {descuento && <p className="mt-2 text-sm text-texto-suave">{textoPromo.antes}: <span className="line-through">{precioAntes(p)}</span> <span className="ml-1 rounded-full bg-oro/20 px-2 py-0.5 text-xs font-semibold text-oro-suave">−{PROMO_DICIEMBRE.pct} %</span></p>}
              <p className={`${descuento ? "mt-1" : "mt-2"} text-3xl font-semibold text-oro-suave`}>{precio(p)}</p>
              <p className="text-sm text-texto-suave">
                {p.creditos} {t.comun.creditos} · {plantilla(t.creditos.porCredito, { precio: internacional || fuera ? formatoUSD(Math.round(usd(p.precioUSDCentavos) / p.creditos)) : formatoCOP(Math.round(porCredito)) })}
              </p>
              <p className="mt-1 text-sm text-oro-suave">
                {plantilla(t.persuasion.equivale, { texto: (t.persuasion.equivalencias as Record<string, string>)[p.id] ?? "" })}
              </p>
              <p className="mt-3 flex-1 text-sm text-texto-suave">{textos?.descripcion ?? p.descripcion}</p>
              <BotonEnviar className={`boton mt-5 w-full ${p.destacado ? "boton-primario" : "boton-secundario"}`} cargando={t.creditos.preparando}>
                {t.creditos.comprar}
              </BotonEnviar>
            </form>
          );
        })}
      </div>

      <form action={accion} className="tarjeta flex flex-wrap items-center justify-between gap-4 border-borde p-5">
        <input type="hidden" name="paquete" value={PAQUETE_PRUEBA.id} />
        {codigo?.valido && <input type="hidden" name="codigo" value={codigo.codigo} />}
        <div className="flex items-center gap-4">
          <Coffee className="h-8 w-8 shrink-0 text-oro" aria-hidden />
          <div>
            <p className="font-display text-2xl">{t.creditos.prueba.titulo}</p>
            <p className="text-sm text-texto-suave">{t.creditos.prueba.texto}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {descuento && <p className="text-sm text-texto-suave line-through">{precioAntes(PAQUETE_PRUEBA)}</p>}
          <p className="text-2xl font-semibold text-oro-suave">{precio(PAQUETE_PRUEBA)}</p>
          <BotonEnviar className="boton boton-secundario px-4 py-2 text-sm" cargando={t.creditos.preparando}>{t.creditos.prueba.boton}</BotonEnviar>
        </div>
      </form>

      <form id="circulo" action={accion} className="tarjeta aparecer scroll-mt-24 border-oro/50 bg-gradient-to-br from-oro/10 via-transparent to-violeta/10 p-6 sm:p-8">
        <input type="hidden" name="paquete" value={oferta.activa ? OFERTA_FUNDADORES.id : PAQUETE_CIRCULO.id} />
        {codigo?.valido && <input type="hidden" name="codigo" value={codigo.codigo} />}
        {oferta.activa && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oro/60 bg-oro/15 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-medium text-oro-suave"><Timer className="h-4 w-4" aria-hidden />{plantilla(t.creditos.fundadores.etiqueta, { cupo: OFERTA_FUNDADORES.cupo })}</p>
            <p className="text-sm text-texto-suave">
              {plantilla(t.creditos.fundadores.quedan, { n: oferta.restantes })} · <CuentaRegresiva hasta={OFERTA_FUNDADORES.hasta} plantillaDias={t.creditos.fundadores.terminaDias} plantillaHoras={t.creditos.fundadores.terminaHoras} />
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-lg">
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-oro"><Sunrise className="h-4 w-4" aria-hidden /> {t.circulo.etiqueta}</p>
            <h2 className="font-display mt-1 text-3xl font-semibold">{t.circulo.nombre}</h2>
            <p className="mt-1 text-texto-suave">{t.circulo.eslogan}</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {t.circulo.beneficios.map((b) => (
                <li key={b} className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-oro" aria-hidden />{b}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-texto-suave">{plantilla(t.circulo.letraPequena, { n: CIRCULO.preguntasPorDia, dias: CIRCULO.diasPorCompra })}</p>
          </div>
          <div className="w-full text-center sm:w-56">
            {oferta.activa ? (
              <>
                <p className="text-lg text-texto-suave line-through">{precioAntes(PAQUETE_CIRCULO)}</p>
                <p className="text-4xl font-semibold text-oro-suave">{precio(OFERTA_FUNDADORES)}</p>
              </>
            ) : (
              <>
                {descuento && <p className="text-lg text-texto-suave line-through">{precioAntes(PAQUETE_CIRCULO)}</p>}
                <p className="text-4xl font-semibold text-oro-suave">{precio(PAQUETE_CIRCULO)}</p>
              </>
            )}
            <p className="text-sm text-texto-suave">{plantilla(t.circulo.porDias, { dias: CIRCULO.diasPorCompra })}</p>
            {!internacional && !oferta.activa && <p className="text-sm text-oro-suave"><TextoTresMonedas texto={t.crecimiento.porDia} cop={descuento ? Math.ceil(cop(PAQUETE_CIRCULO.precioCOP) / CIRCULO.diasPorCompra / 100) * 100 : precioCirculoPorDia()} usdCentavos={Math.ceil(usd(PAQUETE_CIRCULO.precioUSDCentavos) / CIRCULO.diasPorCompra)} /></p>}
            <p className="mt-1 text-xs text-texto-suave">{plantilla(t.circulo.incluyeCreditos, { n: PAQUETE_CIRCULO.creditos })}</p>
            <BotonEnviar className="boton boton-primario mt-4 w-full" cargando={t.creditos.preparando}>
              {miembro ? t.circulo.extender : t.circulo.unirme}
            </BotonEnviar>
            {miembro && perfil?.circulo_hasta && !perfil.ilimitado && (
              <p className="mt-2 text-xs text-exito">{plantilla(t.circulo.activoHasta, { fecha: fechaLarga(perfil.circulo_hasta, idioma) })}</p>
            )}
          </div>
        </div>
      </form>

      <section className="tarjeta p-6">
        <h2 className="font-display text-2xl font-semibold">{t.creditos.cuantoCuesta}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {(Object.keys(COSTOS) as TipoLectura[]).map((tipo) => (
            <li key={tipo} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-exito" aria-hidden />
              {t.lecturas.nombres[tipo]}:{" "}
              <strong>{COSTOS[tipo] === 0 ? t.creditos.gratisDia : `${COSTOS[tipo]} ${COSTOS[tipo] > 1 ? t.comun.creditos : t.comun.credito}`}</strong>
            </li>
          ))}
        </ul>
        <ul className="mt-5 space-y-2 text-sm text-texto-suave">
          <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-exito" aria-hidden />{t.persuasion.garantia}</li>
          <li className="flex items-start gap-2"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-exito" aria-hidden />{internacional ? t.persuasion.pagoSeguroUSD : t.persuasion.pagoSeguro}</li>
        </ul>
      </section>
    </div>
    </ProveedorMoneda>
  );
}
