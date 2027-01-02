import Link from "next/link";
import { createElement } from "react";
import { VISTAS_EXTERNAS } from "@/components/vistas";
import { AudioSibila } from "@/components/AudioSibila";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLectura, requerirUsuario, getPreguntas, getPerfil, getCuantasLecturas, getOrdenPorReferencia, circuloActivo } from "@/lib/dal";
import { comprasVisibles, getPlataforma } from "@/lib/plataforma";
import { instalarDesdePlay } from "@/lib/marca/play";
import { TiendaPlay } from "@/components/TiendaPlay";
import { PedirResena } from "@/components/PedirResena";
import { ConversacionLectura } from "@/components/ConversacionLectura";
import { AvisoDiario } from "@/components/AvisoDiario";
import { COSTO_PREGUNTA, PREGUNTAS_GRATIS_POR_LECTURA } from "@/lib/creditos";
import { LecturaEnVivo } from "@/components/LecturaEnVivo";
import { LecturaTaza } from "@/components/LecturaTaza";
import { LecturaHuevo } from "@/components/LecturaHuevo";
import { LecturaSuerte } from "@/components/LecturaSuerte";
import { AbrirSuerte } from "@/components/AbrirSuerte";
import { BloqueSegunda } from "@/components/BloqueSegunda";
import { EventoMeta } from "@/components/EventoMeta";
import { esSuerte, suerteCompleta } from "@/lib/suerte/oferta";
import { abrirSiPagada, momentoActual, precioSuerte } from "@/lib/suerte/servidor";
import { LecturaTabaco } from "@/components/LecturaTabaco";
import { LecturaVelas } from "@/components/LecturaVelas";
import { LecturaQuiromancia } from "@/components/LecturaQuiromancia";
import { rotuloCarta, imagenCarta } from "@/components/CartaVisual";
import { TiradaInteractiva, type CartaRevelada } from "@/components/TiradaInteractiva";
import { VistaCartaAstral } from "@/components/VistaCartaAstral";
import { RetornoSolar } from "@/components/RetornoSolar";
import { VistaSinastria } from "@/components/VistaSinastria";
import { VistaVidasPasadas } from "@/components/VistaVidasPasadas";
import { VistaAkashicos } from "@/components/VistaAkashicos";
import type { EntradaAkashicos, ResultadoAkashicos } from "@/lib/akashicos";
import type { ResultadoVidasPasadas } from "@/lib/astro/vidas-pasadas";
import { CompartirLectura } from "@/components/CompartirLectura";
import { TIRADAS, POSICIONES_I18N, cartasDeTirada, type CartaTirada, type TipoTirada } from "@/lib/tarot/tiradas";
import { MAZOS, esMazo, type IdMazo } from "@/lib/tarot/mazos";
import { signoPorId, imagenSigno } from "@/lib/zodiaco";
import { NOMBRE_DIMENSION, type DimensionCompatibilidad } from "@/lib/astro/compatibilidad";
import type { PerfilNumerologico } from "@/lib/numerologia";
import { cuadricula, deudasKarmicas, edad, etapas, hoyColombia, mesYDia, planoNombre } from "@/lib/numerologia-avanzada";
import { CLAVES_NUMEROLOGIA, CicloNumerologia, CuadriculaPitagoras, EtapasVida, FichaNumero, MandalaNumerologia, MesDiaPersonal, NombreNumeros } from "@/components/GraficosNumerologia";
import { VistaIChing } from "@/components/VistaIChing";
import type { ResultadoIChing } from "@/lib/iching";
import { SiguientePaso } from "@/components/SiguientePaso";
import type { ResultadoChino } from "@/lib/chino";
import { VistaChino } from "@/components/VistaChino";
import type { EntradaSueno, ResultadoSueno } from "@/lib/suenos";
import type { EntradaVelas } from "@/lib/velas";
import type { ResultadoAura } from "@/lib/aura";
import { VistaAura } from "@/components/VistaAura";
import type { ResultadoSinastria } from "@/lib/astro/sinastria";
import type { DatosNacimiento } from "@/lib/astro/carta";
import type { FuenteCruce } from "@/lib/cruce";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { fechaHora, plantilla } from "@/lib/i18n/formato";
import type { Diccionario } from "@/lib/i18n/diccionarios";
import type { Idioma } from "@/lib/i18n/idiomas";
import { VistaOraculo } from "@/components/VistaOraculo";
import { Pendulo } from "@/components/Pendulo";
import type { ResultadoOraculo } from "@/lib/oraculos/comun";
import type { ResultadoPendulo } from "@/lib/oraculos/pendulo";
import type { ResultadoMaya } from "@/lib/oraculos/maya";
import { VistaMaya } from "@/components/VistaMaya";
import type { ResultadoRevolucion } from "@/lib/astro/revolucion";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.lecturas.lista.titulo };
}

export default async function PaginaLectura({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pago?: string; compra?: string }> }) {
  await requerirUsuario();
  const [{ id }, { pago, compra }] = await Promise.all([params, searchParams]);
  const [leida, t, idioma, perfil, compras, plataforma, h] = await Promise.all([getLectura(id), getT(), getIdioma(), getPerfil(), comprasVisibles(), getPlataforma(), headers()]);
  if (!leida) notFound();
  // El huevo de Año Nuevo: si su pago ya quedó aprobado (retorno o webhook), se abre aquí y se escribe el resto.
  const suerte = esSuerte(leida);
  const lectura = suerte ? { ...leida, ...(await abrirSiPagada(leida)) } : leida;
  const cerrada = suerte && !suerteCompleta(lectura);
  const ordenPagada = suerte && compra ? await getOrdenPorReferencia(compra) : null;
  const lista = lectura.estado === "lista";
  // En el navegador de un Android: la app. Dentro de la app de Google Play, desde la segunda lectura: la reseña.
  const invitaApp = lista && !cerrada && plataforma === "web" && instalarDesdePlay(h.get("x-vercel-ip-country"), h.get("user-agent"));
  const pideResena = lista && !cerrada && plataforma === "android" && (await getCuantasLecturas()) >= 2;
  const preguntas = lectura.estado === "lista" ? await getPreguntas(lectura.id) : [];

  const esQuiromancia = lectura.tipo === "quiromancia";
  const esTaza = lectura.tipo === "chocolate" || lectura.tipo === "cafe";
  const esVelas = lectura.tipo === "velas";
  const esTabaco = lectura.tipo === "tabaco";
  const esHuevo = lectura.tipo === "huevo";
  const urlFoto = esQuiromancia || esTaza || esVelas || esTabaco || esHuevo ? await urlFirmadaPalma(String(lectura.entrada.foto ?? "")) : null;

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{suerte ? "Huevo de Año Nuevo" : t.lecturas.nombres[lectura.tipo]}</p>
          <h1 className={`font-display text-4xl font-semibold${suerte ? " [font-variant-numeric:lining-nums]" : ""}`}>{lectura.titulo}</h1>
          <p className="mt-1 text-sm text-texto-suave">{fechaHora(lectura.creado_en, idioma)}</p>
        </div>
        {!cerrada && <CompartirLectura titulo={lectura.titulo} id={lectura.id} lista={lectura.estado === "lista"} />}
      </header>

      {lectura.tipo.startsWith("tarot") && (
        <VistaTarot tipo={lectura.tipo as TipoTirada} entrada={lectura.entrada} resultado={lectura.resultado} nueva={lectura.estado !== "lista"} idioma={idioma} />
      )}
      {lectura.tipo === "carta_astral" && <VistaCartaAstral resultado={lectura.resultado} entrada={lectura.entrada} t={t} />}
      {lectura.tipo === "numerologia" && <VistaNumerologia resultado={lectura.resultado as unknown as PerfilNumerologico} entrada={lectura.entrada} t={t} />}
      {lectura.tipo === "compatibilidad" && <VistaCompatibilidad entrada={lectura.entrada} resultado={lectura.resultado} t={t} />}
      {lectura.tipo === "iching" && <VistaIChing resultado={lectura.resultado as unknown as ResultadoIChing} t={t} />}
      {lectura.tipo === "chino" && <VistaChino resultado={lectura.resultado as unknown as ResultadoChino} t={t} />}
      {lectura.tipo === "cruce" && <VistaCruce entrada={lectura.entrada} resultado={lectura.resultado} t={t} />}
      {(lectura.tipo === "baraja_espanola" || lectura.tipo === "lenormand" || lectura.tipo === "runas") && (
        <VistaOraculo tipo={lectura.tipo} resultado={lectura.resultado as unknown as ResultadoOraculo} idioma={idioma} titulo={lectura.tipo === "runas" ? t.runas.tusCartas : t.baraja.tusCartas} invertida={t.oraculo.invertida} />
      )}
      {lectura.tipo === "pendulo" && <VistaPendulo resultado={lectura.resultado as unknown as ResultadoPendulo} t={t} />}
      {lectura.tipo === "maya" && <VistaMaya resultado={lectura.resultado as unknown as ResultadoMaya} t={t} idioma={idioma} />}
      {lectura.tipo === "revolucion_solar" && (
        <>
          <RetornoSolar r={lectura.resultado as unknown as ResultadoRevolucion} horaDesconocida={Boolean(lectura.entrada.horaDesconocida)} t={t} idioma={idioma} />
          <VistaCartaAstral resultado={lectura.resultado} entrada={lectura.entrada} t={t} />
        </>
      )}
      {lectura.tipo === "akashicos" && <VistaAkashicos entrada={lectura.entrada as unknown as EntradaAkashicos} resultado={lectura.resultado as unknown as ResultadoAkashicos} t={t} />}
      {lectura.tipo === "vidas_pasadas" && <VistaVidasPasadas resultado={lectura.resultado as unknown as ResultadoVidasPasadas} t={t} />}
      {lectura.tipo === "aura" && <VistaAura resultado={lectura.resultado as unknown as ResultadoAura} t={t} />}
      {lectura.tipo === "sinastria" && <VistaSinastria resultado={lectura.resultado as unknown as ResultadoSinastria} entrada={lectura.entrada as { a?: DatosNacimiento; b?: DatosNacimiento }} t={t} />}
      {VISTAS_EXTERNAS[lectura.tipo] && createElement(VISTAS_EXTERNAS[lectura.tipo]!, { entrada: (lectura.entrada ?? {}) as Record<string, unknown>, resultado: (lectura.resultado ?? {}) as Record<string, unknown>, idioma })}
      {lectura.tipo === "suenos" && <VistaSueno entrada={lectura.entrada as unknown as EntradaSueno} resultado={lectura.resultado as unknown as ResultadoSueno} t={t} />}

      {ordenPagada?.estado === "aprobada" && <EventoMeta evento="Purchase" clave={`compra-${ordenPagada.referencia}`} datos={{ value: Number(ordenPagada.monto_centavos) / 100, currency: ordenPagada.moneda }} />}
      {suerte ? (
        // La clave cambia al abrirse la completa: así se vuelve a pedir el texto y no se queda con la primera parte.
        <LecturaSuerte key={cerrada ? "muestra" : "completa"} id={lectura.id} estadoInicial={lectura.estado} textoInicial={lectura.estado === "lista" ? lectura.interpretacion : null} urlFoto={urlFoto}>
          {cerrada && lista && <OfertaSuerte id={lectura.id} texto={lectura.interpretacion ?? ""} ilimitado={Boolean(perfil?.ilimitado)} app={!compras} pago={pago} />}
          {lista && <BloqueSegunda lectura={lectura} />}
        </LecturaSuerte>
      ) : esQuiromancia ? (
        <LecturaQuiromancia
          id={lectura.id}
          estadoInicial={lectura.estado}
          textoInicial={lectura.interpretacion}
          urlFoto={urlFoto}
          mano={lectura.entrada.mano === "izquierda" ? "izquierda" : "derecha"}
          dominante={lectura.entrada.dominante === "izquierda" ? "izquierda" : "derecha"}
        />
      ) : esVelas ? (
        <LecturaVelas id={lectura.id} estadoInicial={lectura.estado} textoInicial={lectura.interpretacion} urlFoto={urlFoto} entrada={lectura.entrada as unknown as EntradaVelas} />
      ) : esTabaco ? (
        <LecturaTabaco id={lectura.id} estadoInicial={lectura.estado} textoInicial={lectura.interpretacion} urlFoto={urlFoto} />
      ) : esHuevo ? (
        <LecturaHuevo id={lectura.id} estadoInicial={lectura.estado} textoInicial={lectura.interpretacion} urlFoto={urlFoto} />
      ) : esTaza ? (
        <LecturaTaza id={lectura.id} tipo={lectura.tipo === "cafe" ? "cafe" : "chocolate"} estadoInicial={lectura.estado} textoInicial={lectura.interpretacion} urlFoto={urlFoto} />
      ) : (
        <section className="tarjeta p-6 sm:p-8">
          <LecturaEnVivo id={lectura.id} estadoInicial={lectura.estado} textoInicial={lectura.interpretacion} />
        </section>
      )}

      {/* Justo después de la lectura (donde todavía se mira): el aviso de cada mañana. Solo aparece si el navegador lo permite. */}
      {lectura.estado === "lista" && !cerrada && <AvisoDiario clavePublica={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null} />}
      {/* También mientras se escribe: el audio espera a que la lectura esté lista y entonces se graba solo. */}
      {lectura.estado !== "error" && !cerrada && <AudioSibila id={lectura.id} compras={compras} />}
      {lectura.estado === "lista" && !cerrada && (
        <ConversacionLectura
          lecturaId={lectura.id}
          iniciales={preguntas}
          costo={COSTO_PREGUNTA}
          gratisRestantes={PREGUNTAS_GRATIS_POR_LECTURA}
          ilimitado={Boolean(perfil?.ilimitado)}
          enCirculo={circuloActivo(perfil)}
          compras={compras}
        />
      )}
      {lectura.estado === "lista" && !suerte && <SiguientePaso tipo={lectura.tipo} />}
      {invitaApp && <TiendaPlay idioma={idioma} lugar="lectura" />}
      {pideResena && <PedirResena />}
      {lectura.estado === "lista" && !cerrada && perfil && !perfil.ilimitado && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-texto-suave">
          {plantilla(t.crecimiento.saldoLectura, { n: perfil.creditos })}
          {compras && perfil.creditos <= 1 && (
            <Link href="/creditos" className="text-oro-suave underline">{t.persuasion.recargar}</Link>
          )}
        </p>
      )}

      <p className="text-xs text-texto-suave">{t.comun.aviso}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/lecturas" className="boton boton-secundario">{t.comun.misLecturas}</Link>
        <Link href={suerte ? "/suerte" : (lectura.tipo === "ritual_foto" ? `/ritual/${String(lectura.entrada.ritual ?? "prosperidad")}` : rutaNueva(lectura.tipo))} className="boton boton-fantasma">{t.lecturas.detalle.nuevaLectura}</Link>
      </div>
    </article>
  );
}

/** El bloque para abrir la lectura completa, con el precio de hoy. */
async function OfertaSuerte({ id, texto, ilimitado, app, pago }: { id: string; texto: string; ilimitado: boolean; app: boolean; pago?: string }) {
  const momento = await momentoActual();
  return <AbrirSuerte id={id} texto={texto} precio={await precioSuerte(momento)} momento={momento} app={app} ilimitado={ilimitado} pago={pago} />;
}

function rutaNueva(tipo: string) {
  if (tipo.startsWith("tarot")) return "/tarot";
  if (tipo === "carta_astral") return "/carta-astral";
  if (tipo === "numerologia") return "/numerologia";
  if (tipo === "quiromancia") return "/quiromancia";
  if (tipo === "iching") return "/iching";
  if (tipo === "chino") return "/calendario-chino";
  if (tipo === "cruce") return "/cruce";
  if (tipo === "suenos") return "/suenos";
  if (tipo === "sinastria") return "/sinastria";
  if (tipo === "chocolate") return "/chocolate";
  if (tipo === "velas") return "/velas";
  if (tipo === "endulzamiento") return "/endulzamiento";
  if (tipo === "aura") return "/aura";
  if (tipo === "tabaco") return "/tabaco";
  const nuevas: Record<string, string> = {
    revolucion_solar: "/revolucion-solar",
    vidas_pasadas: "/vidas-pasadas",
    akashicos: "/registros-akashicos",
    baraja_espanola: "/baraja-espanola",
    lenormand: "/lenormand",
    runas: "/runas",
    pendulo: "/pendulo",
    cafe: "/cafe",
    huevo: "/huevo",
    maya: "/calendario-maya",
  };
  if (nuevas[tipo]) return nuevas[tipo];
  return "/compatibilidad";
}

async function urlFirmadaPalma(ruta: string) {
  if (!ruta) return null;
  const { data } = await getSupabaseAdmin().storage.from("palmas").createSignedUrl(ruta, 60 * 60);
  return data?.signedUrl ?? null;
}

function VistaTarot({
  tipo,
  entrada,
  resultado,
  nueva,
  idioma,
}: {
  tipo: TipoTirada;
  entrada: Record<string, unknown>;
  resultado: Record<string, unknown>;
  nueva: boolean;
  idioma: Idioma;
}) {
  const mazo: IdMazo = esMazo(entrada.mazo) ? entrada.mazo : "rider";
  const posiciones = POSICIONES_I18N[idioma][tipo] ?? TIRADAS[tipo].posiciones;
  const cartas: CartaRevelada[] = cartasDeTirada((resultado.cartas as CartaTirada[]) ?? [], mazo).map((c) => {
    const pos = posiciones[c.posicion];
    return {
      nombre: c.carta.nombre,
      elemento: c.carta.elemento,
      arcano: c.carta.arcano,
      numero: c.carta.numero,
      ...rotuloCarta(c.carta, mazo),
      imagen: imagenCarta(c.carta, mazo),
      repeticiones: c.carta.arcano === "menor" ? c.carta.numero : 1,
      invertida: c.invertida,
      posicion: pos?.nombre ?? "",
      posicionDescripcion: pos?.descripcion ?? "",
      palabras: c.invertida ? c.carta.palabrasClaveInvertida : c.carta.palabrasClave,
      significado: c.invertida ? c.carta.significadoInvertido : c.carta.significado,
      sombra: c.carta.significadoInvertido,
      amor: c.carta.amor,
      trabajo: c.carta.trabajo,
    };
  });
  return <TiradaInteractiva cartas={cartas} ocultas={nueva} estilo={MAZOS[mazo].estilo} />;
}

function VistaNumerologia({ resultado, entrada, t }: { resultado: PerfilNumerologico; entrada: Record<string, unknown>; t: Diccionario }) {
  const nombre = String(entrada.nombre ?? "");
  const fecha = String(entrada.fecha ?? "");
  const hoy = hoyColombia();
  const vida = etapas(fecha);
  const { mes, dia } = mesYDia(resultado.anioPersonal, hoy);
  return (
    <section className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="tarjeta p-5">
          <h2 className="font-display mb-1 text-2xl">{t.numerologia.constelacion}</h2>
          <p className="mb-2 text-xs text-texto-suave">{t.numerologia.constelacionNota}</p>
          <MandalaNumerologia perfil={resultado} t={t} />
        </div>
        <div className="tarjeta flex flex-col justify-center p-5">
          <h2 className="font-display mb-3 text-2xl">{t.numerologia.cicloTitulo}</h2>
          <CicloNumerologia anio={resultado.anioPersonal} t={t} />
          <p className="mt-4 text-center text-xs uppercase tracking-[0.25em] text-violeta-suave">{t.numerologia.mesTitulo}</p>
          <MesDiaPersonal mes={mes} dia={dia} t={t} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CLAVES_NUMEROLOGIA.map((k, i) => (
          <FichaNumero key={k} clave={k} valor={resultado[k]} t={t} retraso={i * 90} />
        ))}
      </div>
      {vida && (
        <div className="tarjeta space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-2xl">{t.numerologia.etapasTitulo}</h2>
            <p className="text-xs text-texto-suave">{t.numerologia.etapasNota}</p>
          </div>
          <EtapasVida etapas={vida} edad={edad(fecha, hoy)} t={t} />
        </div>
      )}
      {/^\d{4}-\d{2}-\d{2}$/.test(fecha) && (
        <div className="tarjeta space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-2xl">{t.numerologia.cuadriculaTitulo}</h2>
            <p className="text-xs text-texto-suave">{t.numerologia.cuadriculaNota}</p>
          </div>
          <CuadriculaPitagoras cuadro={cuadricula(fecha)} t={t} />
        </div>
      )}
      {nombre && (
        <div className="tarjeta space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-2xl">{t.numerologia.nombreTitulo}</h2>
            <p className="text-xs text-texto-suave">{t.numerologia.nombreNota}</p>
          </div>
          <NombreNumeros plano={planoNombre(nombre)} deudas={deudasKarmicas(nombre, fecha)} t={t} />
        </div>
      )}
    </section>
  );
}

function VistaCompatibilidad({ entrada, resultado, t }: { entrada: Record<string, unknown>; resultado: Record<string, unknown>; t: Diccionario }) {
  const a = signoPorId(String(resultado.signoA));
  const b = signoPorId(String(resultado.signoB));
  const puntaje = Number(resultado.puntaje);
  const dimensiones = (resultado.dimensiones as DimensionCompatibilidad[] | undefined) ?? [];
  const nombreA = String(entrada.nombreA ?? "") || "A";
  const nombreB = String(entrada.nombreB ?? "") || "B";
  return (
    <>
    <section className="tarjeta flex flex-wrap items-center justify-center gap-8 p-6 text-center">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element -- moneda estática pequeña */}
        {a && <img src={imagenSigno(a.id)} alt="" width={96} height={96} className="moneda-signo mx-auto" />}
        <p className="font-display text-xl">{a?.nombre}</p>
      </div>
      <div>
        <p className="font-display text-6xl text-oro-suave">{puntaje}%</p>
        <p className="text-xs uppercase tracking-widest text-texto-suave">{t.compatibilidad.afinidad}</p>
      </div>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element -- moneda estática pequeña */}
        {b && <img src={imagenSigno(b.id)} alt="" width={96} height={96} className="moneda-signo mx-auto" />}
        <p className="font-display text-xl">{b?.nombre}</p>
      </div>
    </section>
    {dimensiones.length > 0 && (
      <section className="tarjeta space-y-4 p-6">
        <h2 className="font-display text-2xl">Su afinidad, planeta por planeta</h2>
        {dimensiones.map((d) => {
          const sa = signoPorId(d.signos[0]);
          const sb = signoPorId(d.signos[1]);
          return (
            <div key={d.clave} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span>
                  <strong>{NOMBRE_DIMENSION[d.clave].nombre}</strong> <span className="text-texto-suave">· {NOMBRE_DIMENSION[d.clave].planetas}</span>
                </span>
                <span className="flex items-center gap-1.5 text-xs text-texto-suave">
                  {/* eslint-disable @next/next/no-img-element -- monedas estáticas pequeñas */}
                  {sa && <img src={imagenSigno(sa.id)} alt="" width={22} height={22} />}
                  {sa?.nombre} ↔ {sb?.nombre}
                  {sb && <img src={imagenSigno(sb.id)} alt="" width={22} height={22} />}
                  {/* eslint-enable @next/next/no-img-element */}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-superficie-2">
                <div className="h-full rounded-full bg-gradient-to-r from-violeta to-oro" style={{ width: `${d.puntaje}%` }} />
              </div>
              <p className="text-right text-xs text-texto-suave">{d.puntaje}%</p>
            </div>
          );
        })}
        <p className="text-xs text-texto-suave">
          {nombreA} y {nombreB}: calculado con la fecha de nacimiento, sin hora. {((resultado.planetas as { a?: { lunaDudosa?: boolean }; b?: { lunaDudosa?: boolean } } | undefined)?.a?.lunaDudosa || (resultado.planetas as { b?: { lunaDudosa?: boolean } } | undefined)?.b?.lunaDudosa) && "Alguna Luna es aproximada: con la hora sería exacta."}
        </p>
      </section>
    )}
    <section className="tarjeta flex flex-wrap items-center justify-between gap-4 border border-oro/40 p-5">
      <div className="max-w-md">
        <p className="font-display text-xl">¿Quieren verlo completo?</p>
        <p className="text-sm text-texto-suave">La sinastría compara sus dos cartas astrales con hora y lugar: los aspectos exactos entre sus planetas, sus casas y la carta de la pareja.</p>
      </div>
      <Link href="/sinastria" className="boton boton-primario shrink-0">
        Ver nuestra sinastría
      </Link>
    </section>
    </>
  );
}

function VistaCruce({ entrada, resultado, t }: { entrada: Record<string, unknown>; resultado: Record<string, unknown>; t: Diccionario }) {
  const fuentes = ((resultado.fuentes as FuenteCruce[] | undefined) ?? []).slice(0, 2);
  const nombres = t.cruce.sistemas as Record<string, string>;
  const pregunta = typeof entrada.pregunta === "string" && entrada.pregunta ? entrada.pregunta : null;
  return (
    <section className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        {fuentes.map((f, i) => (
          <div key={f.sistema} className="contents">
            {i === 1 && <p className="text-center font-display text-4xl text-oro">×</p>}
            <div className="tarjeta p-4">
              <p className="text-xs uppercase tracking-widest text-violeta-suave">{nombres[f.sistema] ?? f.sistema}</p>
              {f.lecturaId ? (
                <Link href={`/lecturas/${f.lecturaId}`} className="mt-1 block text-sm text-oro-suave underline">{f.titulo ?? t.cruce.lecturaPrevia}</Link>
              ) : (
                <p className="mt-1 text-sm text-texto-suave">{t.cruce.desdeDatos}</p>
              )}
            </div>
          </div>
        ))}
      </div>
      {pregunta && <p className="text-sm text-texto-suave">{t.cruce.pregunta}: <span className="text-texto">{pregunta}</span></p>}
    </section>
  );
}

function VistaSueno({ entrada, resultado, t }: { entrada: EntradaSueno; resultado: ResultadoSueno; t: Diccionario }) {
  const emociones = t.suenos.emociones as Record<string, string>;
  return (
    <section className="tarjeta space-y-3 p-6">
      <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.suenos.tuSueno}</p>
      <p className="whitespace-pre-line text-texto-suave">{entrada.texto}</p>
      <div className="flex flex-wrap gap-2 text-xs">
        {entrada.emocion && <span className="rounded-full bg-violeta/20 px-3 py-1 text-violeta-suave">{emociones[entrada.emocion] ?? entrada.emocion}</span>}
        {entrada.recurrente && <span className="rounded-full bg-oro/15 px-3 py-1 text-oro-suave">{t.suenos.recurrente}</span>}
        {entrada.fecha && <span className="rounded-full bg-white/5 px-3 py-1 text-texto-suave">{entrada.fecha}</span>}
        {resultado.previos?.length > 0 && <span className="rounded-full bg-white/5 px-3 py-1 text-texto-suave">{plantilla(t.suenos.conDiario, { n: resultado.previos.length })}</span>}
      </div>
    </section>
  );
}

function VistaPendulo({ resultado, t }: { resultado: ResultadoPendulo; t: Diccionario }) {
  const movimientos = t.pendulo.movimientos as Record<string, string>;
  return (
    <section className="tarjeta flex flex-col items-center gap-2 p-6 text-center">
      <Pendulo movimiento={resultado.movimiento} className="h-56 w-48" />
      <p className="text-xs uppercase tracking-[0.25em] text-violeta-suave">{t.pendulo.respondio}</p>
      <p className="font-display text-4xl text-oro">{movimientos[resultado.movimiento] ?? resultado.movimiento}</p>
    </section>
  );
}

