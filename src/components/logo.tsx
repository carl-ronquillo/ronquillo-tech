/**
 * Brand mark: a "CR" monogram inside a thin ring with a small orbiting dot.
 * Matches the navy and cream palette and the orbit motif used in the hero.
 */
export function Logo({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`logo-mark ${className}`}
    >
      <circle cx="24" cy="24" r="22" className="fill-navy-900/80" />
      <circle
        cx="24"
        cy="24"
        r="21"
        stroke="#FBF7EC"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <circle
        cx="24"
        cy="24"
        r="15.5"
        stroke="#8C9BC0"
        strokeOpacity="0.45"
        strokeWidth="0.75"
        strokeDasharray="1.5 3"
      />
      <g className="logo-orbit" style={{ transformOrigin: "24px 24px" }}>
        <circle cx="24" cy="2.5" r="2.4" fill="#E8A04C" />
      </g>
      <text
        x="24"
        y="29.2"
        textAnchor="middle"
        fontSize="15"
        fontWeight="500"
        letterSpacing="-0.6"
        fill="#FBF7EC"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
      >
        CR
      </text>
    </svg>
  );
}
