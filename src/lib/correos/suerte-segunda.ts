import "server-only";
import { diccionario } from "@/lib/i18n/diccionarios";
import { plantilla } from "@/lib/i18n/formato";
import { escaparHtml, sitio } from "@/lib/correo";
import { conMediaLuna } from "@/lib/suerte/segunda";
import { fondoDe } from "@/lib/suerte/segunda-dibujos";
import { TEXTOS, type Familia, type Tema } from "@/lib/suerte/segunda-textos";
import type { CorreoArmado } from "./plantillas";

const ORO = "#d9b45a";
const ORO_SUAVE = "#f1d99a";
const NOCHE = "#0b0716";
const SUPERFICIE = "#150f26";
const TEXTO = "#ece6f7";
const TEXTO_SUAVE = "#a89fc0";

const DEJO: Record<Tema, string> = { amor: "el amor", trabajo: "el trabajo", dinero: "el dinero", casa: "tu casa y tu familia", viaje: "tu viaje" };

/** El correo del día en que se abre la segunda parte. Solo en español, como la lectura. Uno por persona, sin nada que pagar. */
export function correoSegunda(d: { nombre: string | null; familia: Familia; tema: Tema | null; lectura: string; dia: string; urlBaja: string }): CorreoArmado {
  const t = diccionario("es");
  const base = sitio();
  const { figura } = TEXTOS[d.familia];
  const asunto = `Ya se ve lo que acompaña a ${figura}`;
  const saludo = plantilla(t.correos.saludo, { nombre: d.nombre?.trim().split(/\s+/)[0] || t.inicio.viajero });
  const titulo = "Hoy se abre tu segunda parte";
  const parrafos = [
    `Hace unos días leímos ${figura} en tu vaso de Año Nuevo. ${conMediaLuna(d.dia) ? "Hoy la luna llega a la mitad" : "Hoy es el día"}, y ya se ve lo que quedó a su lado.`,
    ...(d.tema ? [`También miramos lo que dejaste guardado para hoy: ${DEJO[d.tema]}.`] : []),
  ];
  const nota = "Es gratis y se lee en un par de minutos. Queda guardada para cuando quieras entrar.";
  const boton = `Ver qué acompaña a ${figura}`;
  const url = `${base}/suerte/segunda/${d.lectura}?de=correo&utm_source=correo&utm_medium=email&utm_campaign=suerte_segunda`;
  const imagen = `${base}/suerte/correo-${fondoDe(d.familia)}.jpg`;

  const html = `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${escaparHtml(asunto)}</title></head>
<body style="margin:0;padding:0;background:${NOCHE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escaparHtml(nota)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NOCHE};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${SUPERFICIE};border:1px solid rgba(217,180,90,0.35);border-radius:18px;overflow:hidden;">
<tr><td style="padding:0;"><a href="${escaparHtml(url)}"><img src="${imagen}" width="560" alt="Tu vaso de Año Nuevo bajo la media luna" style="display:block;width:100%;height:auto;border-radius:18px 18px 0 0;"></a></td></tr>
<tr><td style="padding:24px 28px 0;">
  <p style="margin:0;font:15px/1.5 Inter,Arial,sans-serif;color:${TEXTO_SUAVE};">${escaparHtml(saludo)}</p>
  <h1 style="margin:8px 0 0;font:600 30px/1.15 'Cormorant Garamond',Georgia,'Times New Roman',serif;color:${ORO_SUAVE};">${escaparHtml(titulo)}</h1>
  ${parrafos.map((p) => `<p style="margin:14px 0 0;font:16px/1.6 Inter,Arial,sans-serif;color:${TEXTO};">${escaparHtml(p)}</p>`).join("")}
</td></tr>
<tr><td align="center" style="padding:24px 28px 8px;">
  <a href="${escaparHtml(url)}" style="display:inline-block;background:${ORO};color:${NOCHE};font:700 15px/1.2 Inter,Arial,sans-serif;text-decoration:none;padding:15px 30px;border-radius:999px;">${escaparHtml(boton)}</a>
</td></tr>
<tr><td align="center" style="padding:6px 28px 30px;">
  <p style="margin:0;font:13px/1.6 Inter,Arial,sans-serif;color:${TEXTO_SUAVE};">${escaparHtml(nota)}<br>Sibila de Arcana</p>
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td align="center" style="padding:18px 20px 0;">
  <p style="margin:0;font:12px/1.7 Inter,Arial,sans-serif;color:#6f6689;">${escaparHtml(t.correos.porque)}
  <a href="${d.urlBaja}" style="color:#9a90b8;text-decoration:underline;">${escaparHtml(t.correos.baja)}</a><br>${escaparHtml(t.correos.direccion)}</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  const texto = [saludo, "", titulo, "", ...parrafos.flatMap((p) => [p, ""]), `${boton}: ${url}`, "", nota, "Sibila de Arcana", "", `${t.correos.porque} ${t.correos.baja}: ${d.urlBaja}`, t.correos.direccion].join("\n");
  return { asunto, html, texto };
}
