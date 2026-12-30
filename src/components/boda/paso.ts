import type { IdiomaBoda } from "@/lib/boda/textos";

/** Anota un paso una sola vez por pestaña: probar cinco parejas no son cinco personas. */
export function anotarPaso(evento: "visita" | "resultado" | "compartido" | "siguiente", pagina: "gunas" | "boda", idioma: IdiomaBoda) {
  try {
    const marca = `arcana_${pagina}_${evento}`;
    if (sessionStorage.getItem(marca)) return;
    sessionStorage.setItem(marca, "1");
  } catch {
    return;
  }
  const compartido = new URLSearchParams(location.search).get("utm_source") === "compartido";
  void fetch("/api/gunas/evento", { method: "POST", body: JSON.stringify({ evento, pagina, idioma, compartido }), headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}
