// Valida el token OIDC que Vercel le da a cada función: así el tablero (proyecto de Vercel) se identifica sin
// una clave compartida que haya que copiar, guardar o renovar. Solo se aceptan los proyectos de esta lista.

import { createPublicKey, verify, type JsonWebKey } from "node:crypto";

const EQUIPO = "campana-edil-s-projects";
const EMISOR = `https://oidc.vercel.com/${EQUIPO}`;
const PERMITIDOS = new Set(["production", "preview"].map((e) => `owner:${EQUIPO}:project:arcana:environment:${e}`));
const MARGEN_S = 30;

type Clave = JsonWebKey & { kid?: string };
export type LeerClaves = () => Promise<Clave[]>;

let guardadas: { hasta: number; claves: Clave[] } | null = null;
const clavesDeVercel: LeerClaves = async () => {
  if (guardadas && guardadas.hasta > Date.now()) return guardadas.claves;
  const r = await fetch(`${EMISOR}/.well-known/jwks`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`Claves de Vercel: ${r.status}`);
  const claves = ((await r.json()) as { keys?: Clave[] }).keys ?? [];
  guardadas = { hasta: Date.now() + 3_600_000, claves };
  return claves;
};

const parte = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Record<string, unknown>;

export async function tokenDelTableroValido(cabecera: string | null, leer: LeerClaves = clavesDeVercel, ahora = Date.now()): Promise<boolean> {
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(cabecera ?? "")?.[1];
  if (!token || token.length > 8000) return false;
  const [h, p, f] = token.split(".");
  try {
    const cab = parte(h), datos = parte(p);
    if (cab.alg !== "RS256" || typeof cab.kid !== "string") return false;
    const s = ahora / 1000;
    if (datos.iss !== EMISOR || datos.aud !== `https://vercel.com/${EQUIPO}` || !PERMITIDOS.has(String(datos.sub))) return false;
    if (typeof datos.exp !== "number" || datos.exp < s - MARGEN_S || (typeof datos.nbf === "number" && datos.nbf > s + MARGEN_S)) return false;
    const clave = (await leer()).find((k) => k.kid === cab.kid && k.kty === "RSA");
    if (!clave) return false;
    return verify("RSA-SHA256", Buffer.from(`${h}.${p}`), createPublicKey({ key: clave, format: "jwk" }), Buffer.from(f, "base64url"));
  } catch {
    return false;
  }
}
