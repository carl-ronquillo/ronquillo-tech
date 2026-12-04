"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/logo";

/**
 * Closing showcase: refined laptop mockup resting on a concrete plinth
 * against a light studio backdrop, displaying a flowing lime/teal ribbon
 * on the screen with a restrained scroll-driven perspective entrance.
 */
export function Showcase({ headline }: { headline: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const laptop = laptopRef.current;
    if (!section || !laptop) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
      const eased = 1 - Math.pow(1 - progress, 3);
      const rotX = (1 - eased) * 10;
      const scale = 0.94 + eased * 0.06;
      const y = (1 - eased) * 28;
      laptop.style.transform = `perspective(1400px) translate3d(0, ${y}px, 0) rotateX(${rotX}deg) scale(${scale})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-trails="calm"
      aria-label="Portfolio showcase"
      className="px-3 py-10 sm:px-6 sm:py-16"
    >
      <div className="relative mx-auto max-w-[78rem] overflow-hidden rounded-[2rem] bg-[#e5e5e0] pt-14 text-ink-950 sm:rounded-[2.5rem] sm:pt-20">
        {/* Soft studio directional light sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_30%_15%,rgba(255,255,255,0.75),transparent_68%),radial-gradient(ellipse_60%_50%_at_80%_75%,rgba(198,255,61,0.12),transparent_65%)]"
        />

        <div className="relative z-10 px-4 sm:px-10">
          <div
            ref={laptopRef}
            className="mx-auto max-w-3xl will-change-transform"
          >
            {/* Laptop lid / bezel */}
            <div className="rounded-t-[1.25rem] border-[6px] border-[#171917] bg-[#050805] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.55)] sm:rounded-t-[1.6rem] sm:border-[10px]">
              {/* Camera notch */}
              <div
                aria-hidden="true"
                className="mx-auto h-2 w-16 rounded-b-lg bg-[#171917]"
              />

              {/* Screen */}
              <div className="relative aspect-[16/10] overflow-hidden rounded-b-[0.4rem] bg-ink-950 p-5 text-fg sm:p-8">
                {/* Sweeping lime/teal ribbon on the screen */}
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 800 500"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                  className="showcase-ribbon pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient id="sc-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#143308" />
                      <stop offset="0.35" stopColor="#2f6b12" />
                      <stop offset="0.68" stopColor="#c6ff3d" />
                      <stop offset="1" stopColor="#d9ff6b" />
                    </linearGradient>
                    <path
                      id="sc-r1"
                      d="M-40 390 C 160 120, 340 460, 520 220 S 700 40, 860 280"
                    />
                  </defs>
                  <use href="#sc-r1" stroke="url(#sc-grad)" strokeWidth="68" opacity="0.14" />
                  <use href="#sc-r1" stroke="url(#sc-grad)" strokeWidth="26" opacity="0.28" />
                  <use href="#sc-r1" stroke="url(#sc-grad)" strokeWidth="6" opacity="0.9" />
                  {[-12, -6, 6, 12].map((dy) => (
                    <use
                      key={dy}
                      href="#sc-r1"
                      stroke="url(#sc-grad)"
                      strokeWidth="0.9"
                      opacity="0.55"
                      transform={`translate(0 ${dy})`}
                    />
                  ))}
                </svg>

                {/* Screen mini UI */}
                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-fg/15 bg-ink-900/70 sm:h-8 sm:w-8">
                      <Logo size={16} />
                    </span>
                    <span className="rounded-full bg-lime px-3 py-1 font-mono text-[9px] font-medium tracking-wider text-ink-950 uppercase sm:text-[10px]">
                      carlronquillo.tech
                    </span>
                  </div>

                  <div className="max-w-md">
                    <p className="text-[clamp(1.25rem,3.4vw,2.6rem)] leading-[0.98] font-light tracking-[-0.035em] text-fg">
                      Carl <span className="em">Ronquillo</span>
                    </p>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-fg-soft sm:text-sm">
                      {headline}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-fg/15 pt-2.5 font-mono text-[9px] text-mute sm:text-[10px]">
                    <span>Pasig City, Philippines</span>
                    <span className="text-lime">BS Computer Science, PLP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop deck / base */}
            <div
              aria-hidden="true"
              className="relative mx-[-3%] h-3 rounded-b-xl bg-linear-to-b from-[#343634] to-[#1a1c1a] shadow-[0_14px_30px_rgba(0,0,0,0.45)] sm:h-4"
            >
              <div className="mx-auto h-1 w-20 rounded-b-md bg-[#4d504d]" />
            </div>
          </div>
        </div>

        {/* Concrete floor / plinth */}
        <div
          aria-hidden="true"
          className="concrete relative -mt-2 h-16 w-full border-t border-white/20 sm:h-24"
        />
      </div>
    </section>
  );
}
