"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/logo";

const SESSION_KEY = "cr_preloaded";
const RING_R = 46;
const RING_C = 2 * Math.PI * RING_R;

/**
 * First-visit counting ring preloader (< 1.8s total).
 * Counts 0 -> 100%, morphs into the CR monogram, and travels into #nav-logo.
 * Skipped on repeat visits in the same session and under reduced motion.
 * Pure overlay (aria-hidden): server HTML is never blocked.
 */
export function Preloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const group = groupRef.current;
    const ring = ringRef.current;
    const countEl = countRef.current;
    if (!overlay || !group || !ring || !countEl) return;

    const finishImmediately = () => {
      document.documentElement.dataset.preloaded = "true";
      overlay.style.display = "none";
    };

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (alreadySeen || reduced) {
      finishImmediately();
      return;
    }

    let raf = 0;
    const timers: number[] = [];
    const COUNT_MS = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      // Ease-out cubic for crisp deceleration into 100%
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);

      countEl.textContent = `${pct}%`;
      ring.style.strokeDashoffset = String(RING_C * (1 - eased));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }

      // Morph counter -> CR monogram
      group.dataset.done = "true";

      const t1 = window.setTimeout(() => {
        const navLogo = document.getElementById("nav-logo");
        const groupRect = group.getBoundingClientRect();

        if (navLogo && groupRect.width > 0) {
          const targetRect = navLogo.getBoundingClientRect();
          const dx =
            targetRect.left +
            targetRect.width / 2 -
            (groupRect.left + groupRect.width / 2);
          const dy =
            targetRect.top +
            targetRect.height / 2 -
            (groupRect.top + groupRect.height / 2);
          const scale = targetRect.width / groupRect.width;

          group.dataset.travel = "true";
          group.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
        }

        overlay.dataset.fade = "true";

        const t2 = window.setTimeout(() => {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // ignore storage errors in private mode
          }
          document.documentElement.dataset.preloaded = "true";
          overlay.style.display = "none";
        }, 720);
        timers.push(t2);
      }, 140);
      timers.push(t1);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  return (
    <div ref={overlayRef} aria-hidden="true" className="preloader">
      <div ref={groupRef} className="preloader-group">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90"
          fill="none"
        >
          <circle
            cx="50"
            cy="50"
            r={RING_R}
            stroke="rgba(245, 245, 240, 0.1)"
            strokeWidth="2"
          />
          <circle
            ref={ringRef}
            cx="50"
            cy="50"
            r={RING_R}
            stroke="#c6ff3d"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C}
          />
        </svg>

        <span
          ref={countRef}
          className="preloader-count absolute font-mono text-sm font-medium tracking-wider text-fg tabular-nums"
        >
          0%
        </span>

        <div className="preloader-logo">
          <Logo size={66} />
        </div>
      </div>
    </div>
  );
}
