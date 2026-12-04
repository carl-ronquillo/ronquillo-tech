/**
 * Static ribbon artwork. Used as the base layer under the WebGL shader and as
 * the full fallback when WebGL is unavailable, Save-Data is on, or the visitor
 * prefers reduced motion. Server component, no client JS.
 */
const RIBBONS = [
  { id: "tf-r1", d: "M-120 140 C 260 -80, 560 480, 820 380 S 1240 60, 1580 560" },
  { id: "tf-r2", d: "M-140 700 C 220 820, 540 280, 900 520 S 1280 900, 1600 660" },
  { id: "tf-r3", d: "M80 -100 C 380 300, 700 80, 960 400 S 1120 760, 1560 820" },
];

const FIBERS = [-16, -10, -5, 5, 10, 16];

export function TrailsFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink-950">
      <svg
        className="trails-fallback-svg absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="tf-grad" x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor="#2a8f9c" />
            <stop offset="0.3" stopColor="#2f6b12" />
            <stop offset="0.62" stopColor="#c6ff3d" />
            <stop offset="1" stopColor="#d9ff6b" />
          </linearGradient>
          {RIBBONS.map((r) => (
            <path key={r.id} id={r.id} d={r.d} />
          ))}
        </defs>

        {RIBBONS.map((r, i) => (
          <g key={r.id} opacity={i === 0 ? 1 : 0.7}>
            <use href={`#${r.id}`} stroke="url(#tf-grad)" strokeWidth="76" opacity="0.06" />
            <use href={`#${r.id}`} stroke="url(#tf-grad)" strokeWidth="36" opacity="0.1" />
            <use href={`#${r.id}`} stroke="url(#tf-grad)" strokeWidth="14" opacity="0.26" />
            <use href={`#${r.id}`} stroke="url(#tf-grad)" strokeWidth="3" opacity="0.85" />
            {FIBERS.map((dy) => (
              <use
                key={dy}
                href={`#${r.id}`}
                stroke="url(#tf-grad)"
                strokeWidth="0.8"
                opacity="0.5"
                transform={`translate(0 ${dy})`}
              />
            ))}
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_28%,#050805_100%)]" />
    </div>
  );
}
