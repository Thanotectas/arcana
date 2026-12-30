/** El total de gunas dentro de un anillo que se llena hasta 36. */
export function AnilloGunas({ total, de36, className = "h-44 w-44" }: { total: number; de36: string; className?: string }) {
  const radio = 60;
  const circ = 2 * Math.PI * radio;
  return (
    <svg viewBox="0 0 150 150" className={`mx-auto ${className}`} role="img" aria-label={`${total} ${de36}`}>
      <circle cx="75" cy="75" r={radio} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="11" />
      <circle cx="75" cy="75" r={radio} fill="none" stroke="#f1d99a" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(total / 36) * circ} ${circ}`} transform="rotate(-90 75 75)" />
      <text x="75" y="80" textAnchor="middle" fontSize="40" fontWeight="700" fill="#ffffff">{total}</text>
      <text x="75" y="101" textAnchor="middle" fontSize="13" fill="#c9bfe0">{de36}</text>
    </svg>
  );
}
