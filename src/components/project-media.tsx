"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ProjectMediaProps {
  src: string | null;
  alt: string;
  code: string;
  sizes: string;
  priority?: boolean;
}

export function ProjectMedia({
  src,
  alt,
  code,
  sizes,
  priority = false,
}: ProjectMediaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-in={inView}
      className="focus-img relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-fg/10 bg-ink-900"
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="cover-fallback flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-mute uppercase">
            <span>{code}</span>
            <span>Preview pending</span>
          </div>
          <div className="my-auto flex items-center justify-center">
            <span className="font-mono text-xs tracking-[0.14em] text-fg-dim uppercase">
              No cover image yet
            </span>
          </div>
          <div className="h-px w-full bg-fg/10" aria-hidden="true" />
        </div>
      )}

      {/* Registration-mark corner ticks */}
      <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-lime/60" />
      <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-lime/60" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-lime/60" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r border-b border-lime/60" />
    </div>
  );
}
