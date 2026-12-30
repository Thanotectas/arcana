import { separarSenales, type MarcaHuevo } from "@/lib/oraculos/huevo";

/** El texto de la lectura sin su anexo, las figuras marcadas en la foto y si el vaso se veía bien. Sin dependencias de servidor. */
export interface AnexoSuerte {
  cuerpo: string;
  marcas: MarcaHuevo[];
  /** false: la foto no era de un vaso o no se distinguía nada. No se ofrece pagar por ella. */
  legible: boolean;
}

export function separarSuerte(texto: string): AnexoSuerte {
  const { cuerpo, marcas } = separarSenales(texto);
  const anexo = texto.slice(cuerpo.length);
  const legible = /"legible"\s*:\s*(true|false)/.exec(anexo)?.[1];
  // Sin anexo (el modelo lo olvidó o se cortó) no se da por buena la foto: antes de cobrar tiene que haber figuras.
  return { cuerpo, marcas, legible: legible === "true" && marcas.length > 0 };
}

/** Para mostrar mientras se escribe: sin el bloque del final, aunque todavía esté a medias. */
export const sinAnexo = (texto: string) => separarSuerte(texto).cuerpo.replace(/```(?:json)?[\s\S]*$/, "").trimEnd();
