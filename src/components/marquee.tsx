interface MarqueeProps {
  items: string[];
  variant?: "text" | "pill";
  reverse?: boolean;
  duration?: number;
}

export function Marquee({
  items,
  variant = "text",
  reverse = false,
  duration = 48,
}: MarqueeProps) {
  if (items.length === 0) return null;

  const group = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-3 pr-3"
    >
      {items.map((item, i) =>
        variant === "text" ? (
          <li
            key={`${item}-${i}`}
            className="flex items-center gap-5 pr-2 font-display text-[clamp(1.75rem,4.6vw,3.5rem)] leading-none font-light tracking-[-0.03em] whitespace-nowrap text-cream-50"
          >
            <span>{item}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-amber"
            />
          </li>
        ) : (
          <li
            key={`${item}-${i}`}
            className="rounded-full border border-cream-50/20 bg-navy-800 px-4 py-2 font-mono text-xs whitespace-nowrap text-cream-100"
          >
            {item}
          </li>
        )
      )}
    </ul>
  );

  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div
        className={`marquee-track flex w-max ${reverse ? "marquee-reverse" : ""}`}
        style={{ animationDuration: `${duration}s` }}
      >
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
