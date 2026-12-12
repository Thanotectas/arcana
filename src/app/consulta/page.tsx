import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { requerirUsuario, getPerfil } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { creditosVisibles } from "@/lib/plataforma";
import { MINUTOS_GRATIS, MINUTOS_GRATIS_VOZ, cartaParaMostrar, productosConsulta, type CartaConsulta } from "@/lib/consulta";
import { ChatConsulta } from "@/components/ChatConsulta";
import { LlamadaSibila } from "@/components/LlamadaSibila";
import { tarifasPara } from "@/lib/consulta-tarifas";
import { mercadoYFactor } from "@/lib/consulta-mercado";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.consulta.titulo, description: t.consulta.intro };
}

/** ¿La consulta sigue abierta o terminó hace menos de 6 horas? (para sumar o retomar minutos sin perder el hilo). */
function esReciente(venceEn: string) {
  return new Date(venceEn).getTime() > Date.now() - 6 * 3_600_000;
}

/** Fecha de hace n días (los minutos guardados duran 90). */
function haceDias(n: number) {
  return new Date(Date.now() - n * 86_400_000).toISOString();
}

/** Consulta privada con Sibila: chat o llamada de voz por tiempo, en el idioma de la persona. */
export default async function PaginaConsulta({ searchParams }: { searchParams: Promise<{ modo?: string }> }) {
  const usuario = await requerirUsuario();
  const modo = (await searchParams).modo === "voz" ? "voz" : "chat";
  const supabase = await createClient();
  const [perfil, t, idioma, compras, { data: ultima }, { count: gratisUsadas }, { mercado, factor }, { data: saldo }] = await Promise.all([
    getPerfil(),
    getT(),
    getIdioma(),
    creditosVisibles(),
    supabase.from("consultas").select("id, vence_en, cartas, gratis, preguntas_max").eq("usuario_id", usuario.id).eq("modo", "chat").order("creado_en", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("consultas").select("id", { count: "exact", head: true }).eq("usuario_id", usuario.id).eq("modo", modo).eq("gratis", true),
    mercadoYFactor(),
    // Minutos que guardó al terminar antes de tiempo (duran 90 días).
    supabase.from("consulta_saldos").select("segundos").eq("usuario_id", usuario.id).eq("modo", modo).gt("actualizado_en", haceDias(90)).maybeSingle(),
  ]);
  const guardados = saldo?.segundos ?? 0;

  const reciente = modo === "chat" && ultima && esReciente(ultima.vence_en) ? ultima : null;
  const { data: mensajes } = reciente
    ? await supabase.from("consultas_mensajes").select("rol, texto").eq("consulta_id", reciente.id).order("creado_en", { ascending: true }).limit(200)
    : { data: [] };
  const cartas = reciente ? ((Array.isArray(reciente.cartas) ? reciente.cartas : []) as unknown as CartaConsulta[]) : [];
  const productos = productosConsulta(t, idioma, compras).map(({ clave, nombre, href, costoTexto }) => ({ clave, nombre, href, costoTexto }));
  const creditos = perfil?.ilimitado ? 999 : perfil?.creditos ?? 0;
  const pestana = (activa: boolean) =>
    `flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition ${activa ? "bg-oro/15 text-oro-suave" : "text-texto-suave hover:text-texto"}`;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.consulta.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.consulta.titulo}</h1>
        <p className="mt-2 text-texto-suave">{t.consulta.intro}</p>
      </div>
      <nav className="tarjeta flex gap-1 p-1">
        <Link href="/consulta" className={pestana(modo === "chat")} aria-current={modo === "chat" ? "page" : undefined}>
          <MessageCircle className="h-4 w-4" aria-hidden />
          {t.consulta.chatTab}
        </Link>
        <Link href="/consulta?modo=voz" className={pestana(modo === "voz")} aria-current={modo === "voz" ? "page" : undefined}>
          <Phone className="h-4 w-4" aria-hidden />
          {t.consulta.vozTab}
        </Link>
      </nav>
      {modo === "voz" ? (
        <LlamadaSibila
          primeraGratis={(gratisUsadas ?? 0) === 0}
          minutosGratis={MINUTOS_GRATIS_VOZ}
          guardados={guardados}
          sesiones={tarifasPara(mercado, "voz", factor)}
          creditos={creditos}
          compras={compras}
          productos={productos}
        />
      ) : (
        <ChatConsulta
          inicial={reciente ? { id: reciente.id, venceEn: reciente.vence_en, cartas: cartas.map((c) => cartaParaMostrar(c, idioma)), guardable: !reciente.gratis && reciente.preguntas_max === null } : null}
          mensajesIniciales={(mensajes ?? []).map((m) => ({ rol: m.rol, texto: m.texto }))}
          primeraGratis={(gratisUsadas ?? 0) === 0}
          minutosGratis={MINUTOS_GRATIS}
          guardados={guardados}
          sesiones={tarifasPara(mercado, "chat", factor)}
          creditos={creditos}
          compras={compras}
          productos={productos}
        />
      )}
    </div>
  );
}
