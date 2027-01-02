import "server-only";
import { esAdmin } from "@/lib/admin";
import { zonaDe } from "@/lib/aviso-diario";
import type { Lectura } from "@/lib/dal";
import type { getSupabaseAdmin } from "@/lib/supabase/admin";
import { fechaEn } from "./oferta";
import { diaSegunda, diasEntre, SEGUNDA, TIPO_CORREO_SEGUNDA } from "./segunda";
import { figuraDe } from "./segunda-servidor";
import type { Familia, Tema } from "./segunda-textos";

export interface PendienteSegunda {
  usuario: string;
  lectura: string;
  correo: string;
  nombre: string | null;
  familia: Familia;
  tema: Tema | null;
  dia: string;
}

/**
 * A quién le toca hoy el correo de su segunda parte: el vaso más reciente de cada persona, desde el día en que se abre y
 * hasta dos días después. Nunca a quien ya volvió, ya lo recibió, no acepta correos o no confirmó el suyo.
 * Con `tambienAvisadas` entran las que ya lo recibieron hoy: así el correo de campaña no les llega el mismo día.
 */
export async function pendientesSegunda(admin: ReturnType<typeof getSupabaseAdmin>, { ahora = new Date(), tambienAvisadas = false }: { ahora?: Date; tambienAvisadas?: boolean } = {}): Promise<PendienteSegunda[]> {
  const { data: lecturas, error } = await admin
    .from("lecturas")
    .select("id, usuario_id, tipo, entrada, resultado, interpretacion, estado, creado_en")
    .eq("tipo", "huevo")
    .not("entrada->>suerte", "is", null)
    .gte("creado_en", "2026-12-30T00:00:00Z")
    .order("creado_en", { ascending: false })
    .limit(2000);
  if (error) throw new Error(`lecturas: ${error.message}`);
  const ids = [...new Set((lecturas ?? []).map((l) => l.usuario_id))];
  if (!ids.length) return [];
  const [perfiles, filas, correos] = await Promise.all([
    admin.from("perfiles").select("id, nombre, idioma, zona_horaria, pais, recibe_correos, ilimitado").in("id", ids),
    admin.from("suerte_segunda").select("lectura_id, usuario_id, tema, avisada_en, abierta_en").in("usuario_id", ids),
    admin.from("correos").select("usuario_id").eq("tipo", TIPO_CORREO_SEGUNDA).eq("estado", "enviado").in("usuario_id", ids),
  ]);
  const fallo = [perfiles, filas, correos].find((r) => r.error)?.error;
  if (fallo) throw new Error(fallo.message);
  const listos = new Set(tambienAvisadas ? [] : [...(filas.data ?? []).filter((f) => f.avisada_en || f.abierta_en).map((f) => f.usuario_id), ...(correos.data ?? []).map((c) => c.usuario_id)]);

  const salida: PendienteSegunda[] = [];
  const vistos = new Set<string>();
  for (const l of (lecturas ?? []) as unknown as Lectura[]) {
    if (vistos.has(l.usuario_id) || listos.has(l.usuario_id)) continue;
    const figura = figuraDe(l);
    if (!figura) continue;
    vistos.add(l.usuario_id);
    const perfil = (perfiles.data ?? []).find((p) => p.id === l.usuario_id);
    if (!perfil?.recibe_correos || perfil.ilimitado) continue;
    const zona = zonaDe(perfil);
    const dia = diaSegunda(fechaEn(zona, new Date(l.creado_en)) ?? l.creado_en.slice(0, 10));
    const pasados = diasEntre(dia, fechaEn(zona, ahora) ?? ahora.toISOString().slice(0, 10));
    if (pasados < 0 || pasados >= SEGUNDA.diasCorreo) continue;
    const { data: cuenta } = await admin.auth.admin.getUserById(l.usuario_id);
    const correo = cuenta?.user?.email;
    if (!correo || !cuenta.user?.email_confirmed_at || esAdmin(correo)) continue;
    const tema = (filas.data ?? []).find((f) => f.lectura_id === l.id)?.tema as Tema | null | undefined;
    salida.push({ usuario: l.usuario_id, lectura: l.id, correo, nombre: perfil.nombre, familia: figura.familia, tema: tema ?? null, dia });
  }
  return salida;
}
