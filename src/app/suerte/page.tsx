import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { CalendarPlus } from "lucide-react";
import { FormularioSuerte } from "@/components/FormularioSuerte";
import { TRAE_COMPLETA } from "@/components/AbrirSuerte";
import { getPerfil, getUsuarioOpcional } from "@/lib/dal";
import { comprasVisibles } from "@/lib/plataforma";
import { COOKIE_YA_ENTRO, rutaSinSesion } from "@/lib/seguridad";
import { SUERTE, suerteCompleta, type MomentoSuerte } from "@/lib/suerte/oferta";
import { misSuertes, momentoActual, precioSuerte, suerteEncendida } from "@/lib/suerte/servidor";

const TITULO = "Tu huevo de Año Nuevo: la suerte de tu 2027";
const DESCRIPCION = "Rompe un huevo en un vaso con agua el 31 a las doce de la noche. El 1 de enero sube la foto y Sibila te lee cómo viene tu 2027.";

export const metadata: Metadata = { title: TITULO, description: DESCRIPCION, alternates: { canonical: "/suerte" }, openGraph: { title: TITULO, description: DESCRIPCION, images: [{ url: "/portadas/suerte.webp", width: 1280, height: 720 }] } };

const PASOS = [
  { titulo: "El 31, a las doce", texto: "Rompe un huevo fresco en un vaso transparente con agua. Vale entero o solo la clara." },
  { titulo: "Déjalo quieto toda la noche", texto: "En la ventana o en un rincón oscuro, como se haga en tu casa. No lo muevas ni lo revuelvas." },
  { titulo: "El 1 de enero, toma la foto", texto: "De lado, a la altura del agua, con la luz detrás. Mira qué figura se formó y súbela aquí." },
];

const FIGURAS = [
  ["Barco", "un viaje largo"],
  ["Casa", "cambio de casa"],
  ["Iglesia o dos figuras juntas", "boda"],
  ["Muchas burbujas", "dinero"],
] as const;

/** Para que Alejandro vea la página como estará cada día: /suerte?ver=antes|oferta|normal, solo con cuenta ilimitada. */
const VER: Record<string, MomentoSuerte> = { antes: "antes", oferta: "oferta", normal: "normal", cerrada: "cerrada" };

/** El huevo de Año Nuevo, en español: cómo hacerlo antes del 1 de enero y la foto del vaso desde ese día. */
export default async function PaginaSuerte({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const [{ ver }, usuario, perfil, encendida, compras] = await Promise.all([searchParams, getUsuarioOpcional(), getPerfil(), suerteEncendida(), comprasVisibles()]);
  const ilimitado = Boolean(perfil?.ilimitado);
  if (!encendida && !ilimitado) redirect("/huevo");
  const momento = (ilimitado && ver && VER[ver]) || (await momentoActual());
  const precio = await precioSuerte(momento);
  const mias = usuario ? (await misSuertes(usuario.id)).filter((l) => l.estado !== "error") : [];
  const entrar = `${rutaSinSesion(Boolean((await cookies()).get(COOKIE_YA_ENTRO)))}?volver=${encodeURIComponent("/suerte")}`;
  const calendario = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: "Mirar mi huevo de Año Nuevo", dates: `${SUERTE.dia.replace(/-/g, "")}T090000/${SUERTE.dia.replace(/-/g, "")}T091500`, details: "Toma la foto del vaso y súbela en https://miarcana.com/suerte" })}`;

  return (
    <div lang="es" dir="ltr" className="mx-auto max-w-2xl space-y-8">
      {!encendida && <p className="rounded-xl border border-violeta/40 bg-violeta/10 px-4 py-3 text-sm text-violeta-suave">Borrador: solo lo ve tu cuenta. Se enciende en /admin/suerte.</p>}
      <header className="space-y-4">
        <Image src="/portadas/suerte.webp" alt="Un vaso con agua y un huevo junto a la ventana, la noche de Año Nuevo" width={1280} height={720} priority className="w-full rounded-2xl border border-borde" />
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">El huevo de Año Nuevo</h1>
        <p className="text-lg text-texto-suave">
          {momento === "antes"
            ? "Se hace el 31 a las doce de la noche y al otro día cuenta cómo viene tu 2027. Prepáralo así y vuelve el 1 de enero con la foto."
            : "La figura que se formó anoche en tu vaso cuenta cómo viene tu 2027. Sube la foto y Sibila te la lee."}
        </p>
      </header>

      {momento === "cerrada" ? (
        <section className="tarjeta p-6"><p>Los vasos de este Año Nuevo ya se leyeron. Volvemos el próximo 31 de diciembre.</p></section>
      ) : momento === "antes" ? (
        <>
          <Pasos />
          <section className="tarjeta space-y-4 border-oro/50 bg-oro/5 p-6">
            <h2 className="font-display text-2xl font-semibold text-oro-suave [font-variant-numeric:lining-nums]">Vuelve el 1 de enero con la foto</h2>
            <p className="text-sm">Desde las doce de la noche subes tu vaso aquí, en miarcana.com/suerte.</p>
            <div className="flex flex-wrap gap-3">
              <a href={calendario} target="_blank" rel="noopener" className="boton boton-primario"><CalendarPlus className="h-4 w-4" aria-hidden /> Recordármelo en Google Calendar</a>
              <a href="/suerte/recordatorio" className="boton boton-secundario">En otro calendario</a>
            </div>
          </section>
          {compras && <Precio momento={momento} precio={precio} />}
          <Figuras />
        </>
      ) : (
        <>
          {mias.length > 0 && (
            <section className="tarjeta space-y-3 p-6">
              <h2 className="font-display text-2xl font-semibold">{mias.length === 1 ? "Tu vaso" : "Tus vasos"}</h2>
              <ul className="space-y-2">
                {mias.map((l, i) => (
                  <li key={l.id}><Link href={`/lecturas/${l.id}`} className="text-oro-suave underline">{suerteCompleta(l) ? "Leer mi 2027 completo" : "Seguir con la lectura"}{mias.length > 1 ? ` (vaso ${mias.length - i})` : ""}</Link></li>
                ))}
              </ul>
            </section>
          )}
          {compras && <Precio momento={momento} precio={precio} />}
          <section id="foto" className="tarjeta p-6">
            {!compras ? (
              <p>Esta lectura todavía no está disponible en la app.</p>
            ) : !precio && !ilimitado ? (
              <p>Por ahora no hay cómo pagar esta lectura desde tu país.</p>
            ) : usuario ? (
              <FormularioSuerte precio={precio?.texto ?? "lo de siempre"} />
            ) : (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-semibold">Sube la foto de tu vaso</h2>
                <p className="text-sm text-texto-suave">Crea tu cuenta para guardar tu lectura. Es gratis y vuelves directo aquí.</p>
                <Link href={entrar} className="boton boton-primario w-full">Subir mi vaso</Link>
              </div>
            )}
          </section>
          <Figuras />
          <details className="tarjeta p-6">
            <summary className="cursor-pointer font-display text-xl">¿Todavía no lo has hecho?</summary>
            <div className="mt-4"><Pasos /></div>
          </details>
        </>
      )}
      <p className="text-xs text-texto-suave">Es una tradición para mirar el año con ilusión, no una certeza. El agua con huevo no se bebe: bótala al terminar.</p>
    </div>
  );
}

function Pasos() {
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {PASOS.map((p, i) => (
        <li key={p.titulo} className="tarjeta p-4">
          <span className="font-display text-2xl text-oro [font-variant-numeric:lining-nums]">{i + 1}</span>
          <h3 className="mt-1 font-semibold text-oro-suave">{p.titulo}</h3>
          <p className="mt-1 text-sm text-texto-suave">{p.texto}</p>
        </li>
      ))}
    </ol>
  );
}

/** Qué se ve gratis y qué se paga, dicho antes de que alguien suba su foto. */
function Precio({ momento, precio }: { momento: MomentoSuerte; precio: { texto: string; antes: string | null } | null }) {
  return (
    <section className="tarjeta space-y-4 p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <h2 className="font-semibold text-oro-suave">Gratis</h2>
          <p className="mt-1 text-sm text-texto-suave">Lo que se formó en tu vaso y la primera figura, leída por Sibila.</p>
        </div>
        <div>
          <h2 className="font-semibold text-oro-suave">Lectura completa{precio ? `: ${precio.texto}` : ""}</h2>
          <ul className="mt-1 space-y-1 text-sm text-texto-suave">{TRAE_COMPLETA.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {precio && (
        <p className="border-t border-borde pt-3 text-sm">
          {precio.antes
            ? momento === "antes"
              ? <>El 1 de enero cuesta <strong className="text-oro">{precio.texto}</strong>. Desde el 2 cuesta {precio.antes}.</>
              : <>Hoy, 1 de enero, cuesta <strong className="text-oro">{precio.texto}</strong>. Desde mañana cuesta {precio.antes}.</>
            : <>Cuesta <strong className="text-oro">{precio.texto}</strong>, en un solo pago.</>}{" "}
          Los créditos de regalo no cubren esta lectura.
        </p>
      )}
    </section>
  );
}

function Figuras() {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-semibold">Lo que cuenta la tradición</h2>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {FIGURAS.map(([figura, sentido]) => (
          <div key={figura} className="flex justify-between gap-4 border-b border-borde/60 py-2"><dt className="text-texto">{figura}</dt><dd className="text-right text-texto-suave">{sentido}</dd></div>
        ))}
      </dl>
      <p className="text-sm text-texto-suave">¿No se parece a nada? Un año que pide paciencia al principio, y también se lee en los hilos y en las burbujas.</p>
    </section>
  );
}
