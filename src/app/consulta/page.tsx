import type { Metadata } from "next";
import { requerirUsuario, getPerfil } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { creditosVisibles } from "@/lib/plataforma";
import { COSTO_BLOQUE, MINUTOS_BLOQUE, MINUTOS_GRATIS, cartaParaMostrar, productosConsulta, type CartaConsulta } from "@/lib/consulta";
import { ChatConsulta } from "@/components/ChatConsulta";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.consulta.titulo, description: t.consulta.intro };
}

/** ¿La consulta sigue abierta o terminó hace menos de una hora? (para sumar minutos sin perder el hilo). */
function esReciente(venceEn: string) {
  return new Date(venceEn).getTime() > Date.now() - 3_600_000;
}

/** Consulta privada con Sibila: chat por tiempo, en el idioma que escriba la persona. */
export default async function PaginaConsulta() {
  const usuario = await requerirUsuario();
  const supabase = await createClient();
  const [perfil, t, idioma, compras, { data: ultima }, { count: gratisUsadas }] = await Promise.all([
    getPerfil(),
    getT(),
    getIdioma(),
    creditosVisibles(),
    supabase.from("consultas").select("id, vence_en, cartas").eq("usuario_id", usuario.id).order("creado_en", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("consultas").select("id", { count: "exact", head: true }).eq("usuario_id", usuario.id).eq("gratis", true),
  ]);

  const reciente = ultima && esReciente(ultima.vence_en) ? ultima : null;
  const { data: mensajes } = reciente
    ? await supabase.from("consultas_mensajes").select("rol, texto").eq("consulta_id", reciente.id).order("creado_en", { ascending: true }).limit(200)
    : { data: [] };
  const cartas = reciente ? ((Array.isArray(reciente.cartas) ? reciente.cartas : []) as unknown as CartaConsulta[]) : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.consulta.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.consulta.titulo}</h1>
        <p className="mt-2 text-texto-suave">{t.consulta.intro}</p>
      </div>
      <ChatConsulta
        inicial={reciente ? { id: reciente.id, venceEn: reciente.vence_en, cartas: cartas.map((c) => cartaParaMostrar(c, idioma)) } : null}
        mensajesIniciales={(mensajes ?? []).map((m) => ({ rol: m.rol, texto: m.texto }))}
        primeraGratis={(gratisUsadas ?? 0) === 0}
        minutosGratis={MINUTOS_GRATIS}
        minutosBloque={MINUTOS_BLOQUE}
        costoBloque={COSTO_BLOQUE}
        creditos={perfil?.ilimitado ? 999 : perfil?.creditos ?? 0}
        compras={compras}
        productos={productosConsulta(t, idioma, compras).map(({ clave, nombre, href, costoTexto }) => ({ clave, nombre, href, costoTexto }))}
      />
    </div>
  );
}
