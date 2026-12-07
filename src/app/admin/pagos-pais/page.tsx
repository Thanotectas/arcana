import type { Metadata } from "next";
import Link from "next/link";
import { requerirAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatoCOP } from "@/lib/creditos";

export const metadata: Metadata = { title: "Pagos por país", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const DIAS = [7, 30, 90];
const PASOS = ["cuentas", "vio_invitacion", "vio_paquetes", "toco_comprar", "abrio_pago", "pago"] as const;
type Paso = (typeof PASOS)[number];
const NOMBRE_PASO: Record<Paso, string> = {
  cuentas: "Cuentas nuevas",
  vio_invitacion: "Sin créditos",
  vio_paquetes: "Vio paquetes",
  toco_comprar: "Tocó comprar",
  abrio_pago: "Abrió el pago",
  pago: "Pagó",
};

const ARABES = ["SA", "AE", "KW", "QA", "BH", "OM", "EG", "MA", "DZ", "TN", "JO", "LB", "PS", "IQ", "YE", "SY", "LY", "SD"];
const LATAM = ["CO", "MX", "AR", "CL", "PE", "EC", "VE", "UY", "PY", "BO", "CR", "PA", "GT", "HN", "SV", "NI", "DO", "CU", "PR"];
const REGIONES = [
  { id: "arabe", nombre: "Mundo árabe", paises: ARABES },
  { id: "latam", nombre: "Latinoamérica", paises: LATAM },
  { id: "otros", nombre: "Resto del mundo", paises: [] as string[] },
];
const regionDe = (pais: string) => (ARABES.includes(pais) ? "arabe" : LATAM.includes(pais) ? "latam" : "otros");

/** Con qué puede pagar hoy alguien de ese país (estimado: PayPal no opera igual en todos lados). */
function medioDePago(pais: string): { texto: string; tono: "ok" | "medio" | "no" } {
  if (pais === "CO") return { texto: "Bold (COP) y PayPal", tono: "ok" };
  if (pais === "SY") return { texto: "Ninguno (sanciones)", tono: "no" };
  if (pais === "IQ" || pais === "YE") return { texto: "Sin medio práctico", tono: "no" };
  if (["EG", "MA", "DZ", "TN", "JO", "LB", "PS", "LY", "SD"].includes(pais)) return { texto: "PayPal (poco usado)", tono: "medio" };
  if (pais === "?") return { texto: "—", tono: "medio" };
  return { texto: "PayPal (USD)", tono: "ok" };
}

const nombres = new Intl.DisplayNames(["es"], { type: "region" });
function nombrePais(pais: string) {
  if (pais === "?") return "Sin dato";
  try {
    return nombres.of(pais) ?? pais;
  } catch {
    return pais;
  }
}

interface Fila {
  pais: string;
  pasos: Record<Paso, number>;
  cop: number;
  usdCentavos: number;
  via: Record<string, number>;
}
const filaVacia = (pais: string): Fila => ({ pais, pasos: { cuentas: 0, vio_invitacion: 0, vio_paquetes: 0, toco_comprar: 0, abrio_pago: 0, pago: 0 }, cop: 0, usdCentavos: 0, via: {} });

/** Trae todas las filas de una consulta, de a 1.000 (el límite de Supabase por pedido). */
async function todas<T>(pedir: (desde: number, hasta: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const salida: T[] = [];
  for (let desde = 0; desde < 50_000; desde += 1000) {
    const { data, error } = await pedir(desde, desde + 999);
    if (error) throw error;
    salida.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return salida;
}

async function calcular(dias: number) {
  const admin = getSupabaseAdmin();
  const desde = new Date(Date.now() - dias * 86_400_000).toISOString();
  const [eventos, perfiles, ordenes] = await Promise.all([
    todas<{ evento: string; usuario_id: string | null; pais: string | null; via: string | null; id: number }>((a, b) =>
      admin.from("eventos_compra").select("id, evento, usuario_id, pais, via").gte("creado_en", desde).order("id").range(a, b),
    ),
    todas<{ id: string; pais: string | null }>((a, b) => admin.from("perfiles").select("id, pais").gte("creado_en", desde).order("id").range(a, b)),
    todas<{ usuario_id: string; monto_centavos: number; moneda: string }>((a, b) =>
      admin.from("ordenes").select("usuario_id, monto_centavos, moneda").eq("estado", "aprobada").eq("es_prueba", false).gte("creado_en", desde).order("id").range(a, b),
    ),
  ]);

  const filas = new Map<string, Fila>();
  const fila = (pais: string | null | undefined) => {
    const p = (pais || "?").toUpperCase();
    if (!filas.has(p)) filas.set(p, filaVacia(p));
    return filas.get(p)!;
  };
  // Cada persona cuenta una vez por paso; sin cuenta, cada evento es una persona distinta.
  const vistos = new Set<string>();
  const paisDeUsuario = new Map<string, string>();
  for (const e of eventos) {
    if (e.usuario_id && e.pais) paisDeUsuario.set(e.usuario_id, e.pais);
    const clave = `${e.evento}:${e.usuario_id ?? `anon-${e.id}`}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const f = fila(e.pais);
    if (e.evento in f.pasos) f.pasos[e.evento as Paso]++;
    if (e.evento === "abrio_pago" && e.via) f.via[e.via] = (f.via[e.via] ?? 0) + 1;
  }
  for (const p of perfiles) {
    fila(p.pais).pasos.cuentas++;
    if (p.pais && !paisDeUsuario.has(p.id)) paisDeUsuario.set(p.id, p.pais);
  }
  const pagaron = new Set<string>();
  for (const o of ordenes) {
    const f = fila(paisDeUsuario.get(o.usuario_id));
    if (!pagaron.has(o.usuario_id)) {
      pagaron.add(o.usuario_id);
      f.pasos.pago++;
    }
    if (o.moneda === "COP") f.cop += o.monto_centavos / 100;
    else f.usdCentavos += o.monto_centavos;
  }
  return { filas: [...filas.values()], desde };
}

const sumar = (filas: Fila[], pais: string): Fila =>
  filas.reduce((t, f) => {
    for (const p of PASOS) t.pasos[p] += f.pasos[p];
    t.cop += f.cop;
    t.usdCentavos += f.usdCentavos;
    for (const [v, n] of Object.entries(f.via)) t.via[v] = (t.via[v] ?? 0) + n;
    return t;
  }, filaVacia(pais));

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "");
const ingresos = (f: Fila) => [f.cop ? formatoCOP(f.cop) : "", f.usdCentavos ? `US$ ${(f.usdCentavos / 100).toFixed(2)}` : ""].filter(Boolean).join(" + ") || "—";
const TONO = { ok: "text-exito", medio: "text-oro-suave", no: "text-peligro" };

function Celdas({ f }: { f: Fila }) {
  return (
    <>
      {PASOS.map((p, i) => {
        const anterior = i > 1 ? f.pasos[PASOS[i - 1]] : 0;
        return (
          <td key={p} className="px-2 py-2 text-right tabular-nums">
            {f.pasos[p] || "·"}
            {i > 1 && f.pasos[p] > 0 && anterior > 0 && <span className="block text-[11px] text-texto-suave">{pct(f.pasos[p], anterior)}</span>}
          </td>
        );
      })}
      <td className="px-2 py-2 text-right tabular-nums">{ingresos(f)}</td>
    </>
  );
}

/** Embudo de compra por país y región, con el medio de pago que hoy le sirve a cada país. Solo administración. */
export default async function PaginaPagosPais({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await requerirAdmin();
  const sp = await searchParams;
  const dias = DIAS.includes(Number(sp.dias)) ? Number(sp.dias) : 30;
  const { filas } = await calcular(dias);
  const total = sumar(filas, "total");
  const boton = (activo: boolean) => `rounded-lg border px-3 py-1 text-sm ${activo ? "border-oro bg-oro/10 text-oro-suave" : "border-borde text-texto-suave hover:text-texto"}`;
  const peso = (f: Fila) => f.pasos.vio_invitacion + f.pasos.vio_paquetes + f.pasos.cuentas;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Administración</p>
          <h1 className="font-display text-4xl font-semibold">Pagos por país</h1>
          <p className="mt-2 max-w-2xl text-texto-suave">
            Últimos {dias} días: cuántas personas de cada país llegan a cada paso de la compra y con qué pueden pagar hoy. Cada persona cuenta una vez por paso; el
            porcentaje es sobre el paso anterior. «Abrió el pago» se cuenta desde el 7 de diciembre de 2026.
          </p>
        </div>
        <nav className="flex gap-1" aria-label="Periodo">
          {DIAS.map((d) => <Link key={d} href={`/admin/pagos-pais?dias=${d}`} className={boton(d === dias)}>{d} días</Link>)}
        </nav>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        {REGIONES.map((r) => {
          const f = sumar(filas.filter((x) => regionDe(x.pais) === r.id && x.pais !== "?"), r.id);
          return (
            <div key={r.id} className="tarjeta p-4">
              <p className="text-sm text-texto-suave">{r.nombre}</p>
              <p className="font-display text-3xl font-semibold">{f.pasos.cuentas} <span className="text-base font-normal text-texto-suave">cuentas</span></p>
              <p className="mt-1 text-sm text-texto-suave">
                {f.pasos.vio_paquetes} vieron paquetes · {f.pasos.toco_comprar} tocaron comprar · {f.pasos.abrio_pago} abrieron el pago · <span className="text-texto">{f.pasos.pago} pagaron</span>
              </p>
              <p className="mt-1 text-sm">{ingresos(f)}</p>
            </div>
          );
        })}
      </section>

      <section className="tarjeta overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-borde text-left text-texto-suave">
            <tr>
              <th className="px-3 py-2 font-normal">País</th>
              <th className="px-2 py-2 font-normal">Medio de pago hoy</th>
              {PASOS.map((p) => <th key={p} className="px-2 py-2 text-right font-normal">{NOMBRE_PASO[p]}</th>)}
              <th className="px-2 py-2 text-right font-normal">Ingresos</th>
            </tr>
          </thead>
          <tbody>
            {REGIONES.map((r) => {
              const propias = filas.filter((x) => regionDe(x.pais) === r.id && x.pais !== "?").sort((a, b) => peso(b) - peso(a));
              if (!propias.length) return null;
              return [
                <tr key={r.id} className="border-b border-borde bg-white/5 font-semibold">
                  <td className="px-3 py-2" colSpan={2}>{r.nombre}</td>
                  <Celdas f={sumar(propias, r.id)} />
                </tr>,
                ...propias.map((f) => {
                  const m = medioDePago(f.pais);
                  return (
                    <tr key={f.pais} className="border-b border-borde/50">
                      <td className="px-3 py-2">{nombrePais(f.pais)} <span className="text-texto-suave">{f.pais}</span></td>
                      <td className={`px-2 py-2 ${TONO[m.tono]}`}>{m.texto}</td>
                      <Celdas f={f} />
                    </tr>
                  );
                }),
              ];
            })}
            {filas.some((x) => x.pais === "?") && (
              <tr className="border-b border-borde/50 text-texto-suave">
                <td className="px-3 py-2" colSpan={2}>Sin dato de país</td>
                <Celdas f={filas.find((x) => x.pais === "?")!} />
              </tr>
            )}
            <tr className="font-semibold">
              <td className="px-3 py-2" colSpan={2}>Total</td>
              <Celdas f={total} />
            </tr>
          </tbody>
        </table>
      </section>

      {Object.keys(total.via).length > 0 && (
        <p className="text-sm text-texto-suave">
          Pasarela al abrir el pago: {Object.entries(total.via).map(([v, n]) => `${v} ${n}`).join(" · ")}
        </p>
      )}
      <p className="text-sm text-texto-suave">
        «Medio de pago hoy» es un estimado: PayPal funciona en el Golfo; en Egipto, el Magreb y Jordania existe pero se usa poco; en Irak y Yemen casi no opera, y
        Siria está bajo sanciones. «Pagó» atribuye cada orden aprobada al país del último evento de compra de la persona (o al de su cuenta).
      </p>
    </div>
  );
}
