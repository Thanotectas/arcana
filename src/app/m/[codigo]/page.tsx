import type { Metadata } from "next";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { LockKeyhole } from "lucide-react";
import { BotonEnviar } from "@/components/BotonEnviar";
import { CompartirImagen, Esperar, MandarEnlace, MarcarAbierto } from "@/components/mitades/Enlace";
import { FormularioCompletar, OtraPersona } from "@/components/mitades/Formularios";
import { MensajeSibila } from "@/components/mitades/MensajeSibila";
import { Moneda } from "@/components/mitades/Moneda";
import { getPerfil, getUsuarioOpcional } from "@/lib/dal";
import { plantilla } from "@/lib/i18n/formato";
import { getIdioma } from "@/lib/i18n/servidor";
import { accionBorrar, accionSoy } from "@/lib/mitades/acciones";
import { leerPar, vincularCuenta } from "@/lib/mitades/almacen";
import { unir } from "@/lib/mitades/calculo";
import { bloquesDe, senaDe, textoUnion, type TextoUnion } from "@/lib/mitades/contenido";
import { ladoPropio, leerIdentidad } from "@/lib/mitades/identidad";
import { enPrueba, mitadesEncendidas, parAbierto } from "@/lib/mitades/interruptor";
import { TEXTOS_MITADES, type TextosMitades } from "@/lib/mitades/textos";
import { mercadoMitades, rutaPar, type Mitad, type Par } from "@/lib/mitades/tipos";
import { COOKIE_YA_ENTRO, rutaSinSesion } from "@/lib/seguridad";

type Props = { params: Promise<{ codigo: string }> };

async function parVisible(codigo: string) {
  const par = await leerPar(codigo);
  return par && (await parAbierto(par)) ? par : null;
}

/** El dominio desde el que se abre: así el enlace de una vista previa lleva a la misma vista previa. */
async function base() {
  const h = await headers();
  if (!enPrueba() && process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

/** Lo que se ve en WhatsApp al llegar el enlace: quién lo manda y la media moneda. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const par = await parVisible((await params).codigo);
  const robots = { index: false, follow: false };
  // «origin»: al salir de aquí, la página siguiente (y sus medidores) no recibe el enlace privado.
  const referrer = "origin" as const;
  if (!par) return { robots, referrer };
  const t = TEXTOS_MITADES[par.idioma];
  const titulo = par.b ? plantilla(t.og.listo, { nombre: plantilla(t.juntas, { a: par.a.nombre, b: par.b.nombre }) }) : plantilla(t.og.titulo, { nombre: par.a.nombre });
  const imagen = { url: `${await base()}/api/mitades/${par.codigo}/imagen?f=enlace${par.b ? "&v=2" : ""}`, width: 1200, height: 630 };
  return {
    title: titulo,
    description: t.og.descripcion,
    robots,
    referrer,
    openGraph: { title: titulo, description: t.og.descripcion, type: "website", siteName: "Arcana", images: [imagen] },
    twitter: { card: "summary_large_image", title: titulo, description: t.og.descripcion, images: [imagen.url] },
  };
}

export default async function PaginaPar({ params }: Props) {
  const { codigo } = await params;
  const par = await parVisible(codigo);
  if (!par) return <NoExiste />;
  const t = TEXTOS_MITADES[par.idioma];
  const [{ persona, vistas }, usuario, jar, origen] = await Promise.all([leerIdentidad(), getUsuarioOpcional(), cookies(), base()]);
  const propio = ladoPropio(par, persona, usuario?.id ?? null);
  const lado = propio ?? vistas[codigo] ?? null;
  if (propio && usuario) await vincularCuenta(par, propio, usuario.id);
  const ruta = rutaPar(codigo, par.idioma);
  const enlace = origen + ruta;

  return (
    // El par manda en el idioma: el teléfono de quien lo recibe puede estar en otro.
    <div lang={par.idioma} dir={par.idioma === "ar" ? "rtl" : "ltr"} className="dos-mitades mx-auto max-w-md space-y-6">
      {lado !== "a" && !par.b && <Invitado par={par} t={t} />}
      {lado === "a" && !par.b && <Espera par={par} t={t} enlace={enlace} porEleccion={!propio} />}
      {par.b && !lado && <QuienEres par={par} b={par.b} t={t} />}
      {par.b && lado && (
        <Completa
          par={par}
          b={par.b}
          t={t}
          lado={lado}
          enlace={enlace}
          conCuenta={Boolean(usuario) || enPrueba()}
          rutaCuenta={`${rutaSinSesion(Boolean(jar.get(COOKIE_YA_ENTRO)))}?volver=${encodeURIComponent(ruta)}`}
        />
      )}
      {par.b && lado && (await mitadesEncendidas(par.idioma)) && <OtraPersona codigo={codigo} idioma={par.idioma} />}
      <p className="text-center text-xs text-texto-suave">{t.aviso}</p>
      {propio && <Borrar codigo={codigo} t={t} />}
    </div>
  );
}

/** Quien recibe el enlace: ve quién se lo mandó antes de poner nada. */
async function Invitado({ par, t }: { par: Par; t: TextosMitades }) {
  const perfil = await getPerfil();
  const n = { nombre: par.a.nombre };
  return (
    <>
      <MarcarAbierto codigo={par.codigo} />
      {/* La caché de la vista previa tarda un instante en mostrar lo recién guardado; la base no. */}
      {enPrueba() && <Esperar codigo={par.codigo} cadaMs={3000} />}
      <header className="text-center">
        <Moneda a={par.a} b={null} idioma={par.idioma} etiqueta={plantilla(t.og.titulo, n)} className="w-56" />
        <h1 className="font-display mt-4 text-4xl font-semibold leading-tight">{plantilla(t.invitado.titulo, n)}</h1>
        <p className="mt-3 text-texto-suave">{t.invitado.texto}</p>
      </header>
      <FormularioCompletar codigo={par.codigo} idioma={par.idioma} nota={plantilla(t.invitado.nota, n)} inicial={perfil ? { nombre: (perfil.nombre ?? "").split(" ")[0], fecha: perfil.fecha_nacimiento ?? "" } : undefined} />
      <Sellos t={t} />
      <form action={accionSoy.bind(null, par.codigo, "a")} className="text-center">
        <BotonEnviar cargando={t.unMomento} className="text-sm text-texto-suave underline underline-offset-4">{plantilla(t.soyA, n)}</BotonEnviar>
      </form>
    </>
  );
}

/** Quien lo creó: su mitad completa, y lo que falta por abrir. */
function Espera({ par, t, enlace, porEleccion }: { par: Par; t: TextosMitades; enlace: string; porEleccion: boolean }) {
  return (
    <>
      <Esperar codigo={par.codigo} />
      <header className="text-center">
        <Moneda a={par.a} b={null} idioma={par.idioma} etiqueta={t.falta} className="w-56" />
        <h1 className="font-display mt-4 text-4xl font-semibold leading-tight">{plantilla(t.tuMitad, { nombre: par.a.nombre })}</h1>
        <p className="mt-1 text-oro-suave">{senaDe(par.a, par.idioma)}</p>
      </header>
      <MiMitad m={par.a} par={par} t={t} />
      <section className="tarjeta space-y-4 border-oro/50 bg-oro/5 p-5 sm:p-6">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold text-oro-suave">{t.falta}</h2>
          <p className="mt-1 text-sm text-texto-suave">{t.faltaTexto}</p>
        </div>
        <Sellos t={t} plano />
        <MandarEnlace codigo={par.codigo} idioma={par.idioma} enlace={enlace} mensaje={t.mensajeInvitar} boton={t.whatsapp} />
        <p className="text-center text-xs text-texto-suave">{t.esperando}</p>
      </section>
      {porEleccion && (
        <form action={accionSoy.bind(null, par.codigo, null)} className="text-center">
          <BotonEnviar cargando={t.unMomento} className="text-sm text-texto-suave underline underline-offset-4">{plantilla(t.volver, { nombre: par.a.nombre })}</BotonEnviar>
        </form>
      )}
    </>
  );
}

function Sellos({ t, plano = false }: { t: TextosMitades; plano?: boolean }) {
  return (
    <ul className={plano ? "space-y-2" : "tarjeta space-y-2 p-5"}>
      {t.sellos.map((s) => (
        <li key={s} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3 text-sm">
          <LockKeyhole className="h-4 w-4 shrink-0 text-oro" aria-hidden />
          <span className="flex-1">{s}</span>
        </li>
      ))}
    </ul>
  );
}

function MiMitad({ m, par, t }: { m: Mitad; par: Par; t: TextosMitades }) {
  return (
    <section className="tarjeta divide-y divide-borde px-5 sm:px-6">
      {bloquesDe(m, par.idioma).map((b, i) => (
        <article key={b.titulo} className="aparecer py-5" style={{ animationDelay: `${i * 120}ms` }}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-oro-suave">{b.titulo}</h2>
            <span className="shrink-0 text-xs text-violeta-suave">{b.dato}</span>
          </div>
          <p className="mt-2 leading-relaxed">{b.texto}</p>
        </article>
      ))}
      {m.metodo === "cielo" && m.planetas.lunaDudosa && <p className="py-3 text-xs text-texto-suave">≈ {t.sinHora}</p>}
    </section>
  );
}

/** El enlace ya completo, abierto en un navegador que no conocemos (casi siempre, el de quien lo creó en Instagram). */
function QuienEres({ par, b, t }: { par: Par; b: Mitad; t: TextosMitades }) {
  const boton = "boton boton-secundario w-full py-3.5 text-base";
  return (
    <>
      <header className="text-center">
        <Moneda a={par.a} b={b} idioma={par.idioma} etiqueta={t.quienEres.titulo} className="w-56" />
        <h1 className="font-display mt-4 text-3xl font-semibold leading-tight">{t.quienEres.titulo}</h1>
      </header>
      <div className="space-y-2">
        <form action={accionSoy.bind(null, par.codigo, "a")}><BotonEnviar cargando={t.unMomento} className={boton}>{par.a.nombre}</BotonEnviar></form>
        <form action={accionSoy.bind(null, par.codigo, "b")}><BotonEnviar cargando={t.unMomento} className={boton}>{b.nombre}</BotonEnviar></form>
        <Link href={rutaPar("", par.idioma).replace(/\/m\/$/, "/mitades")} className="boton boton-fantasma w-full">{t.quienEres.otro}</Link>
      </div>
    </>
  );
}

function Completa({ par, b, t, lado, enlace, conCuenta, rutaCuenta }: { par: Par; b: Mitad; t: TextosMitades; lado: "a" | "b"; enlace: string; conCuenta: boolean; rutaCuenta: string }) {
  const union = unir(par.a, b, par.relacion);
  if (!union) return <NoExiste />;
  const tu = textoUnion(union, par.idioma);
  const mia = lado === "a" ? par.a : b;
  const nombres = plantilla(t.juntas, { a: par.a.nombre, b: b.nombre });
  const prefijo = par.idioma === "es" ? "" : `/${par.idioma}`;
  return (
    <>
      <header className="text-center">
        <Moneda a={par.a} b={b} idioma={par.idioma} etiqueta={nombres} className="w-64" />
        <h1 className="font-display mt-4 text-4xl font-semibold leading-tight">{nombres}</h1>
        <p className="mt-1 text-sm text-violeta-suave">{senaDe(par.a, par.idioma)} ✦ {senaDe(b, par.idioma)}</p>
      </header>
      <Resultado tu={tu} t={t} />
      {lado === "b" && <MandarEnlace codigo={par.codigo} idioma={par.idioma} enlace={enlace} mensaje={t.mensajeAvisar} boton={plantilla(t.avisar, { nombre: par.a.nombre })} />}
      <MensajeSibila codigo={par.codigo} idioma={par.idioma} guardado={par.mensaje} conCuenta={conCuenta} rutaCuenta={rutaCuenta} rutaCompleta={prefijo + (par.idioma === "ar" ? "/abjad" : "/compatibilidad")} />
      <details className="tarjeta group px-5 py-4">
        <summary className="font-display cursor-pointer text-2xl font-semibold text-oro-suave">{t.verMi}</summary>
        <div className="mt-3 space-y-4">{bloquesDe(mia, par.idioma).map((x) => <p key={x.titulo} className="leading-relaxed"><strong className="block text-sm text-violeta-suave">{x.titulo} · {x.dato}</strong>{x.texto}</p>)}</div>
      </details>
      <CompartirImagen codigo={par.codigo} texto={t.compartirImagen} />
    </>
  );
}

function Resultado({ tu, t }: { tu: TextoUnion; t: TextosMitades }) {
  return (
    <section className="tarjeta space-y-5 p-5 sm:p-6">
      <div className="text-center">
        {tu.porcentaje !== null && <p className="font-display text-6xl font-semibold text-oro-suave">{tu.porcentaje}%<span className="ms-2 align-middle font-sans text-sm font-normal text-texto-suave">{t.afinidad}</span></p>}
        <p className="font-display text-3xl font-semibold">{tu.nivel}</p>
        <p className="mt-1 text-xs text-texto-suave">{t.tendencia}</p>
      </div>
      {tu.dimensiones.length > 0 && (
        <ul className="space-y-2.5">
          {tu.dimensiones.map((d) => (
            <li key={d.nombre} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span>{d.nombre}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-superficie-2"><span className="block h-full rounded-full bg-gradient-to-r from-violeta to-oro" style={{ width: `${d.puntaje}%` }} /></span>
              <span className="text-end tabular-nums text-texto-suave">{d.puntaje}</span>
            </li>
          ))}
        </ul>
      )}
      <article>
        <h2 className="font-display text-2xl font-semibold text-oro-suave">{t.une}</h2>
        <p className="mt-1 leading-relaxed">{tu.une}</p>
      </article>
      <article>
        <h2 className="font-display text-2xl font-semibold text-oro-suave">{t.paciencia}</h2>
        <p className="mt-1 leading-relaxed">{tu.paciencia}</p>
      </article>
    </section>
  );
}

function Borrar({ codigo, t }: { codigo: string; t: TextosMitades }) {
  return (
    <details className="text-center text-xs text-texto-suave">
      <summary className="cursor-pointer underline underline-offset-4">{t.borrar}</summary>
      <form action={accionBorrar.bind(null, codigo)} className="mt-3 space-y-2">
        <p>{t.borrarSeguro}</p>
        <BotonEnviar cargando={t.unMomento} className="boton boton-secundario px-4 py-2 text-sm">{t.siBorrar}</BotonEnviar>
      </form>
    </details>
  );
}

async function NoExiste() {
  const idioma = mercadoMitades(await getIdioma()) ?? "es";
  const t = TEXTOS_MITADES[idioma].noExiste;
  const encendida = await mitadesEncendidas(idioma);
  return (
    <div className="mx-auto max-w-md space-y-4 py-12 text-center">
      <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
      <p className="text-texto-suave">{t.texto}</p>
      <Link href={encendida ? "/mitades" : "/"} className="boton boton-primario">{encendida ? t.boton : "Arcana"}</Link>
    </div>
  );
}
