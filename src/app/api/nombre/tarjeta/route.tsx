import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { esBot } from "@/lib/embudo/visitas";
import { simboloDataUri } from "@/lib/marca/simbolo";
import { textoPango } from "@/lib/marca/texto-pango";
import { webpComoDataUri } from "@/lib/marca/imagenes";
import { COLOR_ELEMENTO } from "@/lib/abjad/colores";
import { personaDe } from "@/lib/abjad/libre";
import { TEXTOS_NOMBRE_LIBRE, mercadoNombre } from "@/lib/abjad/libre-textos";
import { TEXTOS_ABJAD } from "@/lib/abjad/textos";

const TAMANO = { width: 1080, height: 1350 };
const LATINO = /^[\p{Script=Latin}\s'’.-]+$/u;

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
 * La imagen para compartir de la lectura del nombre sin cuenta. Es POST y solo desde el sitio: la imagen llega a quien
 * escribió el nombre y no queda en ninguna dirección pública. Las letras árabes se dibujan con Pango (ver texto-pango).
 */
export async function POST(request: NextRequest) {
  const sitio = request.headers.get("sec-fetch-site");
  if ((sitio && sitio !== "same-origin") || esBot(request.headers.get("user-agent"))) return new Response(null, { status: 403 });
  const cuerpo = (await request.json().catch(() => null)) as { nombre?: unknown; escritura?: unknown; idioma?: unknown } | null;
  const idioma = mercadoNombre(cuerpo?.idioma);
  const p = idioma ? personaDe(cuerpo?.nombre, cuerpo?.escritura, idioma) : null;
  if (!idioma || !p) return new Response(null, { status: 400 });

  const t = TEXTOS_NOMBRE_LIBRE[idioma];
  const a = TEXTOS_ABJAD[idioma];
  const arabe = idioma === "ar";
  const latino = p.nombre && LATINO.test(p.nombre) ? p.nombre : "";
  const palabra = a.raices[p.raiz - 1] ?? "";
  const visibles = p.letras.slice(0, 9);
  const lado = visibles.length > 7 ? 92 : 112;
  const enlace = arabe ? "miarcana.com/ar/abjad" : "miarcana.com/abjad";

  const [fondo, nombre, letras, numeroAr, raizAr, retoAr] = await Promise.all([
    webpComoDataUri(join(process.cwd(), "public/fondos/arabesco.webp"), { alto: 1350 }),
    textoPango(p.escritura, p.escritura.length > 14 ? 82 : p.escritura.length > 8 ? 112 : 150, "#f1d99a", 920, "ar"),
    Promise.all(visibles.map((l) => textoPango(l.escrita, 42, "#ffffff", 90, "ar"))),
    arabe ? textoPango(t.imagenNumero, 34, "#b7a5ff", 900, "ar") : null,
    arabe ? textoPango(`${a.raiz} ${p.raiz}: ${palabra}`, 40, "#ece6f7", 900, "ar") : null,
    arabe ? textoPango(t.imagenReto, 58, "#ffffff", 900, "ar") : null,
  ]);
  /* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- ImageResponse no usa next/image */
  const pintado = (x: { uri: string; ancho: number; alto: number }) => <img src={x.uri} width={x.ancho} height={x.alto} />;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0b0716", fontFamily: "Inter", color: "#ece6f7" }}>
        {fondo && <img src={fondo} width={2419} height={1350} style={{ position: "absolute", left: -670, top: 0, opacity: 0.55 }} />}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1350, background: "linear-gradient(180deg, rgba(11,7,22,0.55) 0%, rgba(30,17,69,0.55) 45%, rgba(11,7,22,0.92) 100%)" }} />
        <div style={{ position: "absolute", left: 28, top: 28, width: 1024, height: 1294, borderRadius: 40, border: "2px solid rgba(241,217,154,0.45)" }} />
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "76px 72px 84px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <img src={simboloDataUri()} width={60} height={60} />
            <span style={{ fontFamily: "Cormorant", fontSize: 46, color: "#f1d99a", letterSpacing: 2 }}>Arcana</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            {pintado(nombre)}
            {latino && <span style={{ fontFamily: "Cormorant", fontSize: 58, color: "#ffffff" }}>{latino}</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <div
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", width: 330, height: 330, borderRadius: 330,
                border: "5px solid #d9b45a", boxShadow: "0 0 90px rgba(217,180,90,0.45)",
                background: "radial-gradient(circle at 50% 35%, #4a2a96 0%, #1e1145 60%, #0b0716 100%)",
              }}
            >
              {/* Inter y no Cormorant: con las cifras antiguas de Cormorant, el 1 parece una I. */}
              <span style={{ fontSize: p.total > 999 ? 112 : 140, color: "#ffffff", lineHeight: 1, letterSpacing: -3 }}>{p.total}</span>
            </div>
            {numeroAr ? pintado(numeroAr) : <span style={{ fontSize: 26, letterSpacing: 5, color: "#b7a5ff", textTransform: "uppercase" }}>{t.imagenNumero}</span>}
            {raizAr ? pintado(raizAr) : <span style={{ fontSize: 34, color: "#ece6f7" }}>{`${a.raiz} ${p.raiz}: ${palabra}`}</span>}
          </div>
          {/* De derecha a izquierda, como se escribe el nombre. */}
          <div style={{ display: "flex", flexDirection: "row-reverse", gap: 12 }}>
            {visibles.map((l, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", width: lado, height: 142, padding: "10px 0 12px", borderRadius: 18, background: "rgba(21,15,38,0.85)", border: "1px solid rgba(255,255,255,0.14)", borderTop: `6px solid ${COLOR_ELEMENTO[l.elemento]}` }}>
                <div style={{ display: "flex", height: 72, alignItems: "center" }}>{pintado(letras[i])}</div>
                <span style={{ fontSize: 28, color: "#f1d99a" }}>{l.valor}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            {retoAr ? pintado(retoAr) : <span style={{ fontFamily: "Cormorant", fontSize: 70, color: "#ffffff", lineHeight: 1 }}>{t.imagenReto}</span>}
            <span style={{ fontSize: 34, color: "#0b0716", background: "linear-gradient(135deg, #f1d99a, #d9b45a)", padding: "14px 40px", borderRadius: 999 }}>{enlace}</span>
          </div>
        </div>
      </div>
    ),
    { ...TAMANO, fonts: await fuentes(), headers: { "Cache-Control": "private, no-store" } },
  );
  /* eslint-enable @next/next/no-img-element, jsx-a11y/alt-text */
}
