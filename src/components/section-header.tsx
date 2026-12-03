interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  theme: "navy" | "cream";
}

export function SectionHeader({
  index,
  label,
  title,
  theme,
}: SectionHeaderProps) {
  const isNavy = theme === "navy";
  const monoColor = isNavy ? "text-haze" : "text-navy-700";
  const titleColor = isNavy ? "text-cream-50" : "text-navy-950";
  const ruleColor = isNavy ? "bg-cream-50/15" : "bg-navy-950/15";
  const tickColor = isNavy ? "bg-cream-50/35" : "bg-navy-950/35";

  return (
    <header className="mb-10 md:mb-12">
      <div className="flex items-center gap-3">
        <span
          className={`shrink-0 font-mono text-xs tracking-[0.16em] uppercase ${monoColor}`}
        >
          {index} / {label}
        </span>
        <div className="relative flex flex-1 items-center" aria-hidden="true">
          <span className={`block h-px w-full ${ruleColor}`} />
          <span className={`ml-1 block h-2 w-px ${tickColor}`} />
          <span className={`ml-1 block h-1.5 w-px ${tickColor}`} />
          <span className={`ml-1 block h-2.5 w-px ${tickColor}`} />
        </div>
      </div>
      <h2
        className={`mt-4 font-display text-2xl font-light tracking-[-0.02em] sm:text-3xl md:text-4xl ${titleColor}`}
      >
        {title}
      </h2>
    </header>
  );
}
