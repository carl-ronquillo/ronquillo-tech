import Link from "next/link";
import { TiltCard } from "@/components/motion";

export interface PanelCategory {
  name: string;
  skills: string[];
}

export interface PanelFeatured {
  slug: string;
  code: string;
  title: string;
}

/**
 * Glass "window" in the hero. Every line is real portfolio content
 * (headline, skill categories, featured projects). Tilts toward the cursor.
 */
export function HeroPanel({
  headline,
  categories,
  featured,
}: {
  headline: string;
  categories: PanelCategory[];
  featured: PanelFeatured[];
}) {
  return (
    <TiltCard max={6}>
      <div
        role="group"
        aria-label="Stack and featured work"
        className="glass overflow-hidden rounded-3xl shadow-[0_0_90px_-34px_rgba(198,255,61,0.45)]"
      >
        <div className="flex items-center gap-2 border-b border-fg/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-fg/20" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-fg/20" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-lime" aria-hidden="true" />
          <span className="ml-3 font-mono text-[11px] text-mute">
            ~/carl-ronquillo
          </span>
        </div>

        <div className="space-y-5 p-5 font-mono text-[12.5px] leading-relaxed">
          <div>
            <p className="text-mute">$ whoami</p>
            <p className="mt-1 text-fg">{headline}</p>
          </div>

          {categories.length > 0 && (
            <div>
              <p className="text-mute">$ stack --by-category</p>
              <ul className="mt-1.5 space-y-1.5">
                {categories.map((c) => (
                  <li
                    key={c.name}
                    className="grid grid-cols-[6.75rem_1fr] gap-x-3"
                  >
                    <span className="text-lime">{c.name}</span>
                    <span className="text-fg-soft">{c.skills.join(" · ")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {featured.length > 0 && (
            <div>
              <p className="text-mute">$ open featured/</p>
              <ul className="mt-1.5 space-y-1">
                {featured.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/projects/${p.slug}`}
                      className="group flex min-h-9 items-center justify-between gap-3 rounded-lg px-2 py-1 -mx-2 transition-colors hover:bg-fg/5"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 text-lime">{p.code}</span>
                        <span className="truncate text-fg-soft">
                          {p.title.split(":")[0]}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-lime transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-mute">
            $ <span className="caret" aria-hidden="true" />
          </p>
        </div>
      </div>
    </TiltCard>
  );
}
