import { cronAutorizado } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { correoConfigurado, enviarCorreo, urlBaja } from "@/lib/correo";
import { correoRecuperar } from "@/lib/correos/recuperar";
import { idiomaCorreo } from "@/lib/correos/regalo-creditos";
import { esAdmin } from "@/lib/admin";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";

export const maxDuration = 120;

const HORA = 3_600_000;
/** La orden lleva al menos una hora pendiente (pudo estar pagando) y como mucho siete días (después ya no se recuerda). */
const DESDE_HORAS = 1;
const HASTA_DIAS = 7;

/**
 * Compras sin terminar (en /api/cron/manana y /api/cron/tarde): a quien dejó una orden pendiente y no compró después,
 * un solo correo «tu tirada te espera» con un código de créditos extra: VUELVE5 (+5) si la orden traía un código de
 * promoción que ya venció (BLACK, WHITE…), si no TIRADA (+3). Una vez por persona cada 30 días; nunca a las pruebas,
 * a los administradores ni a quien no acepta correos.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (!correoConfigurado()) return Response.json({ error: "sin_resend_api_key" }, { status: 503 });
  const admin = getSupabaseAdmin();
  const ahora = Date.now();

  const { data: pendientes, error } = await admin
    .from("ordenes")
    .select("id, usuario_id, codigo, creado_en")
    .eq("estado", "pendiente")
    .eq("es_prueba", false)
    .lte("creado_en", new Date(ahora - DESDE_HORAS * HORA).toISOString())
    .gte("creado_en", new Date(ahora - HASTA_DIAS * 24 * HORA).toISOString())
    .order("creado_en", { ascending: false });
  if (error) return Response.json({ error: "ordenes", detalle: error.message }, { status: 500 });
  // La más reciente de cada persona.
  const porUsuario = new Map<string, NonNullable<typeof pendientes>[number]>();
  for (const o of pendientes ?? []) if (!porUsuario.has(o.usuario_id)) porUsuario.set(o.usuario_id, o);
  if (!porUsuario.size) return Response.json({ candidatos: 0, enviados: 0 });

  const ids = [...porUsuario.keys()];
  const [{ data: compras }, { data: avisados }, { data: perfiles }, { data: codigos }] = await Promise.all([
    admin.from("ordenes").select("usuario_id, creado_en").eq("estado", "aprobada").in("usuario_id", ids),
    admin.from("correos").select("usuario_id").eq("tipo", "recuperar_compra").in("usuario_id", ids).gte("creado_en", new Date(ahora - 30 * 24 * HORA).toISOString()),
    admin.from("perfiles").select("id, nombre, idioma, pais, recibe_correos").in("id", ids),
    admin.from("codigos_oferta").select("codigo, activo, vence_en"),
  ]);
  const yaAvisado = new Set((avisados ?? []).map((c) => c.usuario_id));
  const vigente = (c: string | null) => {
    const x = (codigos ?? []).find((k) => k.codigo === c);
    return Boolean(x?.activo && (!x.vence_en || Date.parse(x.vence_en) > ahora));
  };

  const resultados: { orden: string; estado: string }[] = [];
  for (const [usuario, orden] of porUsuario) {
    const perfil = (perfiles ?? []).find((p) => p.id === usuario);
    // Compró después de dejar esta orden: ya no hay nada que recuperar.
    if ((compras ?? []).some((c) => c.usuario_id === usuario && Date.parse(c.creado_en) > Date.parse(orden.creado_en))) continue;
    if (!perfil?.recibe_correos || yaAvisado.has(usuario)) continue;
    const { data: cuenta } = await admin.auth.admin.getUserById(usuario);
    const correo = cuenta?.user?.email;
    if (!correo || !cuenta.user?.email_confirmed_at || esAdmin(correo)) continue;

    const promoVencida = Boolean(orden.codigo && !vigente(orden.codigo));
    const [codigo, creditos] = promoVencida ? ["VUELVE5", 5] : ["TIRADA", 3];
    const idioma = idiomaCorreo(esIdioma(perfil.idioma) ? perfil.idioma : IDIOMA_PREDETERMINADO, perfil.pais);
    const baja = urlBaja(usuario);
    const armado = correoRecuperar({ nombre: perfil.nombre, idioma, urlBaja: baja, codigo, creditos });
    const r = await enviarCorreo({ para: correo, asunto: armado.asunto, html: armado.html, texto: armado.texto, etiqueta: "recuperar_compra", cabeceras: { "List-Unsubscribe": `<${baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
    await admin.from("correos").insert({ usuario_id: usuario, tipo: "recuperar_compra", asunto: armado.asunto, estado: r.ok ? "enviado" : "error", id_proveedor: r.ok ? r.id : null, detalle: r.ok ? null : r.error });
    resultados.push({ orden: orden.id, estado: r.ok ? "enviado" : "error" });
  }
  return Response.json({ candidatos: porUsuario.size, enviados: resultados.filter((x) => x.estado === "enviado").length, resultados });
}
