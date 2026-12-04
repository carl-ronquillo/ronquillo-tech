"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Vertical timeline. A thin lime line draws as you scroll and a glowing dot
 * rides its tip. Children must be <li className="tl-item"> elements; each one
 * lights up (data-passed) once the line reaches it.
 */
export function Timeline({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    const dot = dotRef.current;
    if (!list || !fill || !dot) return;

    const items = Array.from(list.querySelectorAll<HTMLElement>(".tl-item"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = list.getBoundingClientRect();
      const anchor = window.innerHeight * 0.62;
      const raw = rect.height > 0 ? (anchor - rect.top) / rect.height : 1;
      const progress = reduce ? 1 : Math.min(1, Math.max(0, raw));
      fill.style.transform = `scaleY(${progress})`;
      dot.style.top = `${progress * 100}%`;
      for (const el of items) {
        const passed = reduce || el.getBoundingClientRect().top < anchor;
        el.dataset.passed = String(passed);
      }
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
    <ol ref={listRef} className="relative space-y-6 pl-8 sm:pl-10">
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-0 w-px bg-fg/15"
      />
      <div
        ref={fillRef}
        aria-hidden="true"
        className="tl-fill absolute top-0 bottom-0 left-0 w-px origin-top bg-lime shadow-[0_0_14px_rgba(198,255,61,0.7)]"
        style={{ transform: "scaleY(0)" }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="absolute -left-[5px] z-10 h-[11px] w-[11px] rounded-full bg-lime shadow-[0_0_18px_5px_rgba(198,255,61,0.65)]"
        style={{ top: "0%" }}
      />
      {children}
    </ol>
  );
}
