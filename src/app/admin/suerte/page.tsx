import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { AdminSegunda } from "@/components/AdminSegunda";
import { BotonEnviar } from "@/components/BotonEnviar";
import { requerirAdmin } from "@/lib/admin";
import { formatoCOP, formatoUSD } from "@/lib/creditos";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { separarSuerte } from "@/lib/suerte/anexo";
import { AJUSTE_SUERTE, PAQUETE_SUERTE, SUERTE, suerteCompleta } from "@/lib/suerte/oferta";
import { suerteEncendida } from "@/lib/suerte/servidor";

export const metadata: Metadata = { title: "Huevo de Año Nuevo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function cambiar(formData: FormData) {
  "use server";
  await requerirAdmin();
  const { error } = await getSupabaseAdmin().from("ajustes").upsert({ clave: AJUSTE_SUERTE, valor: formData.get("encender") === "1" ? "1" : "0", actualizado_en: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/suerte");
}

/** Personas en cada paso, sin las cuentas ilimitadas (administración y pruebas). */
async function calcular() {
  const admin = getSupabaseAdmin();
  const [vistas, lecturas, eventos, ordenes, ilimitadas] = await Promise.all([
    admin.from("vistas_pagina").select("ruta, vistas").in("ruta", ["/suerte", "/es/suerte"]).limit(5000),
    admin.from("lecturas").select("usuario_id, estado, entrada, interpretacion").eq("tipo", "huevo").not("entrada->>suerte", "is", null).order("creado_en", { ascending: false }).limit(1000),
    admin.from("eventos_compra").select("evento, usuario_id, pais").eq("paquete", PAQUETE_SUERTE).not("usuario_id", "is", null).order("id", { ascending: false }).limit(1000),
    admin.from("ordenes").select("usuario_id, monto_centavos, moneda").eq("paquete", PAQUETE_SUERTE).eq("estado", "aprobada").eq("es_prueba", false).limit(1000),
    admin.from("perfiles").select("id").eq("ilimitado", true),
  ]);
  const error = [vistas, lecturas, eventos, ordenes, ilimitadas].find((r) => r.error)?.error;
  if (error) throw new Error(error.message);
  const propias = new Set((ilimitadas.data ?? []).map((p) => p.id));
  const de = <T extends { usuario_id: string | null }>(filas: T[] | null) => (filas ?? []).filter((f) => f.usuario_id && !propias.has(f.usuario_id));
  const personas = (filas: { usuario_id: string | null }[]) => new Set(filas.map((f) => f.usuario_id)).size;
  const fotos = de(lecturas.data);
  const toques = de(eventos.data);
  const pagos = de(ordenes.data);
  const paises = new Map<string, number>();
  for (const p of new Map(toques.map((e) => [e.usuario_id, e.pais ?? "?"])).values()) paises.set(p, (paises.get(p) ?? 0) + 1);
  return {
    pasos: [
      ["Veces que se abrió la página", (vistas.data ?? []).reduce((s, v) => s + Number(v.vistas), 0)],
      ["Subieron la foto", personas(fotos)],
      ["Vieron el precio con su vaso", personas(fotos.filter((l) => l.estado === "lista" && (suerteCompleta(l) || separarSuerte(l.interpretacion ?? "").legible)))],
      ["Tocaron pagar", personas(toques.filter((e) => e.evento === "toco_comprar"))],
      ["Abrieron el pago", personas(toques.filter((e) => e.evento === "abrio_pago"))],
      ["Pagaron", personas(pagos)],
    ] as [string, number][],
    usd: pagos.filter((o) => o.moneda === "USD").reduce((s, o) => s + Number(o.monto_centavos), 0),
    cop: pagos.filter((o) => o.moneda === "COP").reduce((s, o) => s + Number(o.monto_centavos) / 100, 0),
    paises: [...paises.entries()].sort((a, b) => b[1] - a[1]),
    fallidas: fotos.filter((l) => l.estado === "error" && suerteCompleta(l)).length,
  };
}

/** El huevo de Año Nuevo: interruptor y cuántas personas llegaron, subieron foto y pagaron. */
export default async function PaginaAdminSuerte() {
  await requerirAdmin();
  const [encendida, d] = await Promise.all([suerteEncendida(), calcular()]);
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
        <h1 className="font-display text-4xl font-semibold">Huevo de Año Nuevo</h1>
        <p className="mt-2 text-texto-suave">
          La lectura completa cuesta {formatoUSD(SUERTE.oferta.usdCentavos)} ({formatoCOP(SUERTE.oferta.cop)} en Colombia) el 1 de enero y {formatoUSD(SUERTE.normal.usdCentavos)} ({formatoCOP(SUERTE.normal.cop)}) desde el 2, hasta el 31 de enero. Precios y fechas están en src/lib/suerte/oferta.ts.
        </p>
      </div>
      <section className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-2xl">miarcana.com/suerte</h2>
          <p className="text-sm text-texto-suave"><strong className={encendida ? "text-exito" : "text-peligro"}>{encendida ? "encendida" : "apagada"}</strong> · apagarla no afecta a quien ya pagó</p>
        </div>
        <form action={cambiar}>
          <input type="hidden" name="encender" value={encendida ? "0" : "1"} />
          <BotonEnviar className={`boton ${encendida ? "boton-secundario" : "boton-primario"}`}>{encendida ? "Apagar" : "Encender"}</BotonEnviar>
        </form>
      </section>
      <section className="tarjeta space-y-3 p-5">
        <dl className="divide-y divide-borde/60">
          {d.pasos.map(([nombre, n]) => (
            <div key={nombre} className="flex justify-between py-2"><dt>{nombre}</dt><dd className="tabular-nums font-semibold">{n}</dd></div>
          ))}
        </dl>
        <p className="text-sm text-texto-suave">Ventas: {[d.usd ? formatoUSD(d.usd) : "", d.cop ? formatoCOP(d.cop) : ""].filter(Boolean).join(" + ") || "ninguna"}{d.paises.length ? ` · Países que tocaron pagar: ${d.paises.map(([p, n]) => `${p} ${n}`).join(", ")}` : ""}</p>
        {d.fallidas > 0 && <p className="text-sm text-peligro">{d.fallidas} lectura(s) pagadas quedaron sin escribir. La persona puede tocar «Reintentar» sin pagar de nuevo.</p>}
        <p className="text-xs text-texto-suave">El primer número cuenta visitas y no personas; los demás son personas. No incluye las cuentas ilimitadas.</p>
      </section>
      <AdminSegunda />
      <p className="flex flex-wrap gap-4 text-sm">Ver cómo queda:
        <Link href="/suerte?ver=antes" className="text-oro-suave underline">antes del 1</Link>
        <Link href="/suerte?ver=oferta" className="text-oro-suave underline">el 1 de enero</Link>
        <Link href="/suerte?ver=normal" className="text-oro-suave underline">desde el 2</Link>
      </p>
    </div>
  );
}
