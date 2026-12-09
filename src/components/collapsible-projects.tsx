"use client";

import { useId, useRef, useState } from "react";

interface CollapsibleProjectsProps {
  count: number;
  children: React.ReactNode;
}

export function CollapsibleProjects({
  count,
  children,
}: CollapsibleProjectsProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);

  if (count <= 0) return null;

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (!next && anchorRef.current) {
        const rect = anchorRef.current.getBoundingClientRect();
        if (rect.top < 80) {
          anchorRef.current.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
      }
      return next;
    });
  };

  return (
    <div ref={anchorRef}>
      <div
        id={panelId}
        aria-hidden={!open}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,0.7,0.2,1)] ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-2">
            {children}
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-4">
        <span aria-hidden="true" className="h-px flex-1 bg-fg/12" />
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-fg/18 bg-[#090e09]/85 px-6 py-3 font-mono text-xs tracking-[0.14em] text-fg uppercase backdrop-blur-md transition-all duration-300 hover:border-lime/55 hover:text-lime"
        >
          <span>
            {open
              ? "Show fewer projects"
              : `Show ${count} more ${count === 1 ? "project" : "projects"}`}
          </span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime/15 px-1.5 font-mono text-[10px] text-lime">
            {open ? "−" : `+${count}`}
          </span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={`h-3.5 w-3.5 text-lime transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          >
            <path
              d="M3.5 6L8 10.5L12.5 6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <span aria-hidden="true" className="h-px flex-1 bg-fg/12" />
      </div>
    </div>
  );
}
