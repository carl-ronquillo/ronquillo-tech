"use client";

import { useEffect, useRef, useState } from "react";
import type { Contacts } from "@/lib/types";
import { Logo } from "./logo";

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
  const [activeId, setActiveId] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const navItems: NavItem[] = [
    { id: "work", label: "Work", href: "#work" },
    { id: "about", label: "About", href: "#about" },
    ...(showExperience || showCertificates
      ? [
          {
            id: "background",
            label: showExperience ? "Experience" : "Certificates",
            href: "#background",
          },
        ]
      : []),
    { id: "contact", label: "Contact", href: "#contact" },
  ];

  // Scroll state: nav gets a more solid surface after leaving the hero
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section tracking
  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showExperience, showCertificates]);

  // Mobile overlay: scroll lock, Escape, focus trap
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
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && focusables.length > 0) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-3 right-0 left-0 z-40 px-4 sm:top-4 sm:px-6">
        <div className="site-container flex items-center justify-between gap-3 px-0!">
          <a
            href="#top"
            aria-label={`${fullName}, back to top`}
            className="logo-link inline-flex min-h-11 items-center rounded-full"
          >
            <Logo size={46} />
          </a>

          <nav
            aria-label="Primary navigation"
            className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 backdrop-blur-md transition-colors duration-300 md:flex ${
              scrolled
                ? "border-cream-50/20 bg-navy-950/85"
                : "border-cream-50/15 bg-navy-900/55"
            }`}
          >
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 font-mono text-xs tracking-wide transition-all duration-300 ${
                    isActive
                      ? "bg-cream-50 text-navy-950"
                      : "text-cream-100/80 hover:bg-cream-50/10 hover:text-cream-50"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center gap-1.5 rounded-full border border-cream-50/25 bg-navy-900/55 px-4 font-mono text-xs font-medium tracking-wider text-cream-50 uppercase backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-cream-50 hover:text-navy-950 md:inline-flex"
            >
              <span>Resume</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label="Open navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-cream-50/25 bg-navy-900/70 px-4 font-mono text-xs tracking-wider text-cream-50 uppercase backdrop-blur-md transition-colors hover:border-cream-50/50 md:hidden"
            >
              <span>Menu</span>
              <span aria-hidden="true" className="flex flex-col gap-[3px]">
                <span className="block h-px w-4 bg-cream-50" />
                <span className="block h-px w-2.5 self-end bg-cream-50" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-overlay"
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="menu-overlay fixed inset-0 z-50 flex flex-col justify-between bg-navy-950 px-6 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="flex items-center justify-between">
            <Logo size={46} />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-50/25 px-4 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:bg-navy-800"
            >
              Close
            </button>
          </div>

          <ul className="my-auto flex flex-col">
            {navItems.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{ animationDelay: `${120 + idx * 70}ms` }}
                  className="nav-link-in flex min-h-16 items-center justify-between border-b border-cream-50/10 py-3 font-display text-4xl font-light tracking-[-0.03em] text-cream-50 transition-colors hover:text-amber"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-haze">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div
            className="nav-link-in flex flex-col gap-4 border-t border-cream-50/15 pt-5"
            style={{ animationDelay: "480ms" }}
          >
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase"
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
