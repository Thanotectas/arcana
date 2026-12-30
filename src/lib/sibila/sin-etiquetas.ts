/**
 * Las redes y Telegram muestran tal cual las etiquetas de página: si a la IA se le escapa un «<br>», la persona lo ve.
 * Quita las etiquetas (también escritas como «&lt;br&gt;») y los espacios «&nbsp;». Un «<3» o un «a < b» se quedan.
 */
export function sinEtiquetas(texto: string): string {
  return texto
    .replace(/&lt;(\/?[a-z][^&<>]*)&gt;/gi, "<$1>")
    .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, "\n")
    .replace(/<\/?[a-z][^<>]*>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
