// Sube un video o su póster al bucket público «videos» (PUT ?ruta=series/ep5t2-es.mp4, cuerpo = el archivo).
// Protegida con la clave «subir_video» de public.claves_internas (solo la lee el rol de servicio), en el encabezado x-clave.
import { createClient } from "jsr:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RUTA = /^[a-z0-9-]+(\/[a-z0-9-]+)*\/[\w.-]+\.(mp4|jpg)$/i;
const MAX = 50 * 1024 * 1024;

Deno.serve(async (req) => {
  if (req.method !== "PUT") return new Response("usa PUT", { status: 405 });
  const { data } = await admin.from("claves_internas").select("valor").eq("nombre", "subir_video").maybeSingle();
  const clave = req.headers.get("x-clave") ?? "";
  if (!data?.valor || clave.length !== data.valor.length || clave !== data.valor) return new Response("clave inválida", { status: 401 });
  const ruta = new URL(req.url).searchParams.get("ruta") ?? "";
  if (!RUTA.test(ruta) || ruta.includes("..")) return new Response("ruta inválida", { status: 400 });
  const archivo = new Uint8Array(await req.arrayBuffer());
  if (!archivo.length || archivo.length > MAX) return new Response("tamaño inválido", { status: 413 });
  const tipo = ruta.endsWith(".jpg") ? "image/jpeg" : "video/mp4";
  const { error } = await admin.storage.from("videos").upload(ruta, archivo, { contentType: tipo, upsert: true, cacheControl: "86400" });
  if (error) return new Response(`error: ${error.message}`, { status: 500 });
  const url = admin.storage.from("videos").getPublicUrl(ruta).data.publicUrl;
  return Response.json({ url, bytes: archivo.length });
});
