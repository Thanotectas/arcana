import { COMPANERA, FIGURA, fondoDe, marcado, sombraLuna } from "@/lib/suerte/segunda-dibujos";
import type { Familia } from "@/lib/suerte/segunda-textos";
import "./segunda-suerte.css";

/**
 * El vaso de noche con sus figuras en el cielo y la luna como está de verdad.
 * - espera: la figura de la persona y, a su lado, solo las estrellas de la otra.
 * - lista: la figura sola, arriba del vaso.
 * - abierta: las dos; con `dibujar`, la segunda se traza.
 */
export function EscenaSegunda({ familia, fase, luna, dibujar = false, corta = false, children }: { familia: Familia; fase: "espera" | "lista" | "abierta"; luna: number; dibujar?: boolean; corta?: boolean; children?: React.ReactNode }) {
  const sola = fase === "lista";
  return (
    <div className={`sg-escena${corta ? " sg-corta" : ""}`}>
      <svg viewBox={corta ? "0 0 400 330" : "0 0 400 580"} preserveAspectRatio="xMidYMin slice" aria-hidden>
        <image href={`/suerte/${fondoDe(familia)}.webp`} width="400" height="580" />
        <g transform="translate(356 46)">
          <image href="/suerte/luna.webp" x="-23" y="-23" width="46" height="46" />
          <path d={sombraLuna(luna, 22.4)} fill="#0e0820" fillOpacity="0.92" />
        </g>
        {[170, 190, 206, 222, 184, 214].map((x, i) => <circle key={x} className="sg-polvo" style={{ "--i": i } as React.CSSProperties} cx={x} cy={262} r={i % 2 ? 1 : 1.5} />)}
        <g className="sg-fig" style={{ transform: sola ? "translate(117px, 78px) scale(1.66)" : "translate(44px, 118px) scale(1.14)" }} dangerouslySetInnerHTML={{ __html: marcado(FIGURA[familia]) }} />
        {!sola && <g className={`sg-dos${fase === "espera" ? " sg-oculta" : ""}${dibujar ? " sg-dibuja" : ""}`} transform="translate(186 84) scale(1.56)" dangerouslySetInnerHTML={{ __html: marcado(COMPANERA[familia]) }} />}
      </svg>
      {children}
    </div>
  );
}
