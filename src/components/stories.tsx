"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "./logo";

export interface StoryItem {
  id: string;
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  summary: string;
  role: string;
  duration: string;
  tech: string[];
  coverUrl: string | null;
  coverAlt: string;
}

const SLIDE_MS = 6500;

export function Stories({ items }: { items: StoryItem[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());

  const progressRef = useRef(0);
  const holdStart = useRef(0);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<() => void>(() => {});
  const prevRef = useRef<() => void>(() => {});
  const closeFnRef = useRef<() => void>(() => {});

  const count = items.length;

  const goTo = useCallback(
    (i: number) => {
      progressRef.current = 0;
      setProgress(0);
      setIndex(i);
      const item = items[i];
      if (item) setSeen((prev) => new Set(prev).add(item.id));
    },
    [items]
  );

  const close = useCallback(() => {
    setOpen(false);
    setPaused(false);
    triggerRef.current?.focus();
  }, []);

  const next = useCallback(() => {
    if (index >= count - 1) close();
    else goTo(index + 1);
  }, [index, count, goTo, close]);

  const prev = useCallback(() => {
    goTo(Math.max(0, index - 1));
  }, [index, goTo]);

  useEffect(() => {
    nextRef.current = next;
    prevRef.current = prev;
    closeFnRef.current = close;
  }, [next, prev, close]);

  // Auto-advance timer (paused while holding, disabled for reduced motion)
  useEffect(() => {
    if (!open || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      progressRef.current = Math.min(
        1,
        progressRef.current + (now - last) / SLIDE_MS
      );
      last = now;
      setProgress(progressRef.current);
      if (progressRef.current >= 1) nextRef.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, paused, index]);

  // Scroll lock, keyboard controls, focus trap
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeFnRef.current();
      } else if (e.key === "ArrowRight") {
        nextRef.current();
      } else if (e.key === "ArrowLeft") {
        prevRef.current();
      } else if (e.key === "Tab") {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]):not([tabindex="-1"])'
        );
        if (!nodes || nodes.length === 0) return;
        const first = nodes[0]!;
        const last = nodes[nodes.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openAt = (i: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    goTo(i);
    setOpen(true);
  };

  const onHoldStart = () => {
    holdStart.current = Date.now();
    setPaused(true);
  };
  const onHoldEnd = () => setPaused(false);
  const onTapPrev = () => {
    if (Date.now() - holdStart.current > 350) return;
    prev();
  };
  const onTapNext = () => {
    if (Date.now() - holdStart.current > 350) return;
    next();
  };

  if (count === 0) return null;
  const item = items[index];

  return (
    <>
      <ul
        aria-label="Project stories"
        className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <li key={it.id} className="shrink-0">
            <button
              type="button"
              onClick={(e) => openAt(i, e.currentTarget)}
              aria-label={`Open story: ${it.title}`}
              className="story-bubble flex w-22 flex-col items-center gap-2 text-center"
            >
              <span className="relative block h-[4.75rem] w-[4.75rem]">
                <span
                  aria-hidden="true"
                  className={`story-bubble-ring absolute inset-0 rounded-full transition-opacity ${
                    seen.has(it.id) ? "opacity-35" : ""
                  }`}
                />
                <span className="absolute inset-[3px] flex items-center justify-center overflow-hidden rounded-full border-[3px] border-cream-50 bg-navy-900 font-mono text-xs text-cream-50">
                  {it.coverUrl ? (
                    <Image
                      src={it.coverUrl}
                      alt=""
                      fill
                      sizes="76px"
                      className="object-cover"
                    />
                  ) : (
                    <span>{it.code.replace("PRJ-", "")}</span>
                  )}
                </span>
              </span>
              <span className="line-clamp-2 w-full font-mono text-[11px] leading-tight text-navy-900">
                {it.shortTitle}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && item && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Project story ${index + 1} of ${count}: ${item.title}`}
          className="fixed inset-0 z-80 flex items-center justify-center bg-navy-950/90 backdrop-blur-sm"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close story"
            onClick={close}
            className="absolute inset-0 cursor-default"
          />

          <div className="relative flex h-dvh w-full max-w-md flex-col overflow-hidden bg-navy-900 sm:h-[min(46rem,94dvh)] sm:rounded-4xl sm:border sm:border-cream-50/15">
            {item.coverUrl ? (
              <Image
                src={item.coverUrl}
                alt={item.coverAlt}
                fill
                sizes="28rem"
                className="object-cover"
              />
            ) : (
              <div className="hero-fluted-fallback absolute inset-0" />
            )}
            <div className="absolute inset-0 bg-linear-to-b from-navy-950/75 via-navy-950/25 to-navy-950/95" />

            {/* Progress segments */}
            <div className="relative z-20 flex gap-1.5 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
              {items.map((it, i) => (
                <div
                  key={it.id}
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-cream-50/25"
                >
                  <div
                    className="h-full origin-left rounded-full bg-cream-50"
                    style={{
                      transform: `scaleX(${
                        i < index ? 1 : i === index ? progress : 0
                      })`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="relative z-30 flex items-center justify-between px-4 pt-3">
              <div className="flex items-center gap-2.5">
                <Logo size={36} />
                <div className="leading-tight">
                  <p className="font-mono text-xs tracking-[0.14em] text-cream-50 uppercase">
                    {item.code}
                  </p>
                  <p className="font-mono text-[11px] text-cream-100/75">
                    {item.duration}
                  </p>
                </div>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close story"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream-50/25 bg-navy-950/50 font-mono text-sm text-cream-50 transition-colors hover:bg-navy-800"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            {/* Tap zones */}
            <button
              type="button"
              aria-label="Previous project"
              className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-w-resize"
              onPointerDown={onHoldStart}
              onPointerUp={onHoldEnd}
              onPointerCancel={onHoldEnd}
              onPointerLeave={onHoldEnd}
              onClick={onTapPrev}
            />
            <button
              type="button"
              aria-label="Next project"
              className="absolute inset-y-0 right-0 z-10 w-1/3 cursor-e-resize"
              onPointerDown={onHoldStart}
              onPointerUp={onHoldEnd}
              onPointerCancel={onHoldEnd}
              onPointerLeave={onHoldEnd}
              onClick={onTapNext}
            />

            {/* Slide content */}
            <div
              key={item.id}
              className="story-slide pointer-events-none relative z-20 mt-auto flex flex-col gap-4 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            >
              <h3 className="font-display text-2xl leading-tight font-light tracking-[-0.02em] text-cream-50">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-cream-100">
                {item.summary}
              </p>
              <p className="font-mono text-xs text-cream-100/80">
                Role: {item.role}
              </p>
              {item.tech.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {item.tech.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-cream-50/25 bg-navy-950/60 px-2.5 py-1 font-mono text-[11px] text-cream-50"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href={`/projects/${item.slug}`}
                onClick={close}
                className="pointer-events-auto relative z-30 mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5"
              >
                <span>View case study</span>
                <span aria-hidden="true">↗</span>
              </Link>
              <p className="text-center font-mono text-[10px] tracking-wider text-cream-100/60 uppercase">
                Tap sides to browse. Hold to pause.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
