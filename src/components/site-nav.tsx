"use client";

import { useEffect, useRef, useState } from "react";
import type { Contacts } from "@/lib/types";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

interface SiteNavProps {
  fullName: string;
  contacts: Pick<Contacts, "email" | "linkedin_url" | "github_url">;
  showExperience: boolean;
  showCertificates: boolean;
}

export function SiteNav({
  fullName,
  contacts,
  showExperience,
  showCertificates,
}: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("projects");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const navItems: NavItem[] = [
    { id: "projects", label: "Projects", href: "#projects" },
    { id: "skills", label: "Skills", href: "#skills" },
    ...(showExperience
      ? [{ id: "experience", label: "Experience", href: "#experience" }]
      : []),
    { id: "education", label: "Education", href: "#education" },
    ...(showCertificates
      ? [{ id: "certificates", label: "Certificates", href: "#certificates" }]
      : []),
    { id: "contact", label: "Contact", href: "#contact" },
  ];

  // Track active section with IntersectionObserver
  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showExperience, showCertificates]);

  // Body scroll lock, Escape key, and focus trap when mobile overlay is open
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const overlay = overlayRef.current;
    const focusables = overlay
      ? Array.from(
          overlay.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];

    const firstFocusable = focusables[0];
    const lastFocusable = focusables[focusables.length - 1];
    firstFocusable?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && focusables.length > 0) {
        if (e.shiftKey && document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable?.focus();
        } else if (!e.shiftKey && document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const shortName = fullName.split(" ").slice(0, 2).join(" ") || "Carl Ronquillo";

  return (
    <>
      <header className="fixed top-4 right-0 left-0 z-40 px-4 sm:px-6">
        <div className="site-container flex items-center justify-between gap-3 px-0!">
          {/* Left brand mark */}
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-2 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:text-amber"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4 text-cream-50"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
              <path d="M4 13c2.5-3 5.5-3 8 0s5.5 3 8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="hidden sm:inline">Ronquillo Tech</span>
            <span className="sm:hidden">{shortName}</span>
          </a>

          {/* Center frosted pill nav (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-cream-50/15 bg-navy-900/65 px-2 py-1.5 backdrop-blur-md md:flex"
          >
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-xs tracking-wide transition-colors ${
                    isActive
                      ? "bg-cream-50/12 text-cream-50"
                      : "text-cream-100/75 hover:text-cream-50"
                  }`}
                >
                  {isActive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-amber"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center gap-1.5 rounded-full bg-cream-50 px-4 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5 hover:bg-cream-100 md:inline-flex"
            >
              <span>Resume</span>
              <span aria-hidden="true">↗</span>
            </a>

            {/* Mobile menu trigger (>=44px tap target) */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label="Open navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-50/20 bg-navy-900/70 px-4 font-mono text-xs tracking-wider text-cream-50 uppercase backdrop-blur-md transition-colors hover:border-cream-50/40 md:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile overlay */}
      {menuOpen && (
        <div
          id="mobile-nav-overlay"
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-navy-950 px-6 pt-6 pb-8 md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-[0.16em] text-haze uppercase">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-50/20 px-4 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:border-cream-50/40 hover:bg-navy-800"
            >
              Close
            </button>
          </div>

          <ul className="my-auto flex flex-col gap-2">
            {navItems.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between border-b border-cream-50/10 py-3 font-display text-2xl font-light text-cream-50 transition-colors hover:text-amber"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-haze">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-4 border-t border-cream-50/15 pt-5">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform active:scale-[0.99]"
            >
              <span>Download resume</span>
              <span aria-hidden="true">↗</span>
            </a>

            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-haze">
              <a
                href={`mailto:${contacts.email}`}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center hover:text-cream-50"
              >
                {contacts.email}
              </a>
              <div className="flex items-center gap-4">
                <a
                  href={contacts.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-cream-50"
                >
                  GitHub ↗
                </a>
                <a
                  href={contacts.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-cream-50"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
