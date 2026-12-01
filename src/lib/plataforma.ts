import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";

export type Plataforma = "web" | "pwa" | "android";

/** Desde dónde abrió la persona: la app de Google Play, la PWA instalada o el navegador. */
export const getPlataforma = cache(async (): Promise<Plataforma> => {
  const v = (await cookies()).get("plataforma")?.value;
  return v === "android" || v === "pwa" ? v : "web";
});

/**
 * En la app de Google Play no se venden créditos (Play exige su propia
 * facturación para bienes digitales): se ocultan los botones de compra.
 */
export async function comprasVisibles() {
  return (await getPlataforma()) !== "android";
}

/**
 * ¿Se muestra el enlace a Créditos? En la web siempre; en la app de Google Play, solo si la facturación de Play está
 * configurada (allí /creditos vende con Google Play, nunca con PayPal ni Bold).
 */
export async function creditosVisibles() {
  if (await comprasVisibles()) return true;
  return Boolean((process.env.GOOGLE_PLAY_CUENTA ?? "").trim());
}
