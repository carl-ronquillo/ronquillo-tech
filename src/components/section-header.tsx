import type { ReactNode } from "react";

interface SectionHeaderProps {
  index: string;
  label: string;
  children: ReactNode;
}

export function SectionHeader({ index, label, children }: SectionHeaderProps) {
  return (
    <header className="mb-12 md:mb-16">
      <p className="eyebrow">
        {index} / {label}
      </p>
      <h2 className="mt-5 max-w-3xl text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.035em] text-fg">
        {children}
      </h2>
    </header>
  );
}
