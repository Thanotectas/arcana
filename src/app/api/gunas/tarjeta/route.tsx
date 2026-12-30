import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { esBot } from "@/lib/embudo/visitas";
import { simboloDataUri } from "@/lib/marca/simbolo";
import { textoPango } from "@/lib/marca/texto-pango";
import { webpComoDataUri } from "@/lib/marca/imagenes";
import { gunasDe, type EntradaGunas } from "@/lib/boda/gunas";
import { idiomaBoda, textosBoda } from "@/lib/boda/textos";
import { textosVedica } from "@/lib/vedica/textos";

const TAMANO = { width: 1080, height: 1350 };
/** Escrituras que nuestras fuentes dibujan. Un nombre en otra (tamil, bengalí…) saldría en cuadros: se pone «लड़का» o «लड़की». */
const LATINO = /^[\p{Script=Latin}\s'’.-]+$/u;
const DEVANAGARI = /^[\p{Script=Devanagari}\p{Script=Latin}\s'’.\u200c\u200d-]+$/u;

async function fuentes() {
  const [cormorant, inter] = await Promise.all([
    readFile(join(process.cwd(), "src/app/fuentes/CormorantGaramond-SemiBold.ttf")),
    readFile(join(process.cwd(), "src/app/fuentes/Inter-Medium.ttf")),
  ]);
  return [
    { name: "Cormorant", data: cormorant, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 500 as const, style: "normal" as const },
  ];
}

/**
 * La imagen para compartir de /gunas: los dos nombres, el total de 36 y las ocho partes. Sin fechas de nacimiento. Es
 * POST y solo desde el sitio: llega a quien la pidió y no queda en ninguna dirección pública. El devanagari se dibuja
 * con Pango (ver texto-pango).
 */
export async function POST(request: NextRequest) {
  const sitio = request.headers.get("sec-fetch-site");
  if ((sitio && sitio !== "same-origin") || esBot(request.headers.get("user-agent"))) return new Response(null, { status: 403 });
  const cuerpo = (await request.json().catch(() => null)) as (EntradaGunas & { idioma?: unknown }) | null;
  const idioma = idiomaBoda(cuerpo?.idioma);
  const r = idioma ? gunasDe(cuerpo) : null;
  if (!idioma || !r?.ok) return new Response(null, { status: 400 });

  const t = textosBoda(idioma).gunas;
  const m = textosVedica(idioma).milanVista;
  const hindi = idioma === "hi";
  const enlace = `miarcana.com${idioma === "es" ? "" : `/${idioma}`}/gunas`;

  /* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- ImageResponse no usa next/image */
  /** Un texto: en letras latinas va directo; con devanagari, dibujado con Pango. */
  const pintar = async (texto: string, tamano: number, color: string, ancho: number, fuente: "Cormorant" | "Inter" = "Inter") => {
    if (LATINO.test(texto) || !/\p{Script=Devanagari}/u.test(texto)) return <span style={{ fontFamily: fuente, fontSize: tamano, color, textAlign: "center", lineHeight: 1.1 }}>{texto}</span>;
    const x = await textoPango(texto, Math.round(tamano * 0.72), color, ancho, "hi");
    return <img src={x.uri} width={x.ancho} height={x.alto} />;
  };
  const nombre = (n: string, rol: string) => {
    const visible = LATINO.test(n) || DEVANAGARI.test(n) ? n : rol;
    return pintar(visible, visible.length > 16 ? 44 : visible.length > 10 ? 56 : 68, "#ffffff", 430, "Cormorant");
  };
  const [fondo, chico, chica, de36, nivel, reto, partes, letras] = await Promise.all([
    webpComoDataUri(join(process.cwd(), "public/portadas/kundli-milan.webp"), { alto: 768 }),
    nombre(r.a.nombre, t.chico),
    nombre(r.b.nombre, t.chica),
    pintar(m.de36, 34, "#b7a5ff", 320),
    pintar(m.niveles[r.nivel].titulo, 50, "#f1d99a", 900, "Cormorant"),
    pintar(t.imagenReto, 62, "#ffffff", 940, "Cormorant"),
    Promise.all(r.kootas.map((k) => pintar(m.kootas[k.id].nombre, 30, "#ece6f7", 210))),
    fuentes(),
  ]);
  const radio = 128;
  const circ = 2 * Math.PI * radio;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0b0716", fontFamily: "Inter", color: "#ece6f7" }}>
        {fondo && <img src={fondo} width={1376} height={768} style={{ position: "absolute", left: -148, top: 60, opacity: 0.8 }} />}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1350, background: "linear-gradient(180deg, rgba(11,7,22,0.7) 0%, rgba(11,7,22,0.1) 24%, rgba(11,7,22,0.35) 44%, rgba(11,7,22,0.97) 60%, #0b0716 100%)" }} />
        <div style={{ position: "absolute", left: 28, top: 28, width: 1024, height: 1294, borderRadius: 40, border: "2px solid rgba(241,217,154,0.45)" }} />
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "66px 66px 76px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <img src={simboloDataUri()} width={56} height={56} />
            <span style={{ fontFamily: "Cormorant", fontSize: 44, color: "#f1d99a", letterSpacing: 2 }}>Arcana</span>
          </div>
          <div style={{ display: "flex", width: 948, alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", width: 440, justifyContent: "center" }}>{chico}</div>
            <span style={{ fontSize: 34, color: "#f1d99a" }}>+</span>
            <div style={{ display: "flex", width: 440, justifyContent: "center" }}>{chica}</div>
          </div>
          <div style={{ display: "flex", position: "relative", width: 300, height: 300, alignItems: "center", justifyContent: "center", borderRadius: 300, background: "radial-gradient(circle at 50% 35%, #4a2a96 0%, #1e1145 60%, #0b0716 100%)" }}>
            <svg width="300" height="300" viewBox="0 0 300 300" style={{ position: "absolute", left: 0, top: 0 }}>
              <circle cx="150" cy="150" r={radio} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="18" />
              <circle cx="150" cy="150" r={radio} fill="none" stroke="#f1d99a" strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(r.total / 36) * circ} ${circ}`} transform="rotate(-90 150 150)" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 104, color: "#ffffff", lineHeight: 1, letterSpacing: -3 }}>{String(r.total)}</span>
              {de36}
            </div>
          </div>
          <div style={{ display: "flex" }}>{nivel}</div>
          <div style={{ display: "flex", flexWrap: "wrap", width: 948, justifyContent: "space-between", rowGap: 22 }}>
            {r.kootas.map((k, i) => (
              <div key={k.id} style={{ display: "flex", flexDirection: "column", width: 222, gap: 12, padding: "16px 18px", borderRadius: 18, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                <div style={{ display: "flex", height: hindi ? 44 : 36, alignItems: "center" }}>{partes[i]}</div>
                <span style={{ fontSize: 26, color: "#f1d99a" }}>{`${k.puntos} / ${k.maximo}`}</span>
                <div style={{ display: "flex", width: 186, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.14)" }}>
                  <div style={{ display: "flex", width: Math.round((k.puntos / k.maximo) * 186), height: 8, borderRadius: 8, background: k.puntos / k.maximo >= 0.75 ? "#7fd6a4" : "#f1d99a" }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {reto}
            <span style={{ fontSize: 34, color: "#0b0716", background: "linear-gradient(135deg, #f1d99a, #d9b45a)", padding: "14px 40px", borderRadius: 999 }}>{enlace}</span>
          </div>
        </div>
      </div>
    ),
    { ...TAMANO, fonts: letras, headers: { "Cache-Control": "private, no-store" } },
  );
  /* eslint-enable @next/next/no-img-element, jsx-a11y/alt-text */
}
