/**
 * Sonidos de la mesa de Sibila en la consulta: el ambiente de las velas (muy bajito, en bucle), el barajar cuando
 * aparece la baraja y la carta al voltearse. Solo en el navegador; si no se puede reproducir, no pasa nada.
 * Los audios están en public/marca/sonidos/ (generados con ElevenLabs).
 */
const VOLUMEN_AMBIENTE = 0.35;
const VOLUMEN_EFECTOS = 0.8;

let ambienteAudio: HTMLAudioElement | null = null;

function efecto(archivo: string) {
  if (typeof window === "undefined") return;
  try {
    const a = new Audio(`/marca/sonidos/${archivo}`);
    a.volume = VOLUMEN_EFECTOS;
    void a.play().catch(() => {});
  } catch {
    /* sin audio */
  }
}

export const sonidos = {
  /** Enciende o apaga el ambiente de velas (se enciende con un toque de la persona, por las reglas del navegador). */
  ambiente(encender: boolean) {
    if (typeof window === "undefined") return;
    try {
      if (!encender) {
        ambienteAudio?.pause();
        return;
      }
      if (!ambienteAudio) {
        ambienteAudio = new Audio("/marca/sonidos/velas.mp3");
        ambienteAudio.loop = true;
        ambienteAudio.volume = VOLUMEN_AMBIENTE;
      }
      void ambienteAudio.play().catch(() => {});
    } catch {
      /* sin audio */
    }
  },
  barajar: () => efecto("barajar.mp3"),
  voltear: () => efecto("voltear.mp3"),
};
