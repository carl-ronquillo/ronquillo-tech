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
    { id: "stack", label: "Stack", href: "#stack" },
    ...(showExperience
      ? [{ id: "experience", label: "Experience", href: "#experience" }]
      : []),
    ...(showCertificates
      ? [{ id: "certificates", label: "Certificates", href: "#certificates" }]
      : []),
    { id: "contact", label: "Contact", href: "#contact" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      <header className="fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-6">
        <div className="site-container flex items-center justify-between gap-3 px-0!">
          <a
            id="nav-logo"
            href="#top"
            aria-label={`${fullName}, home`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/15 bg-ink-900/60 backdrop-blur-[10px]"
          >
            <Logo size={26} />
          </a>

          <nav
            aria-label="Primary navigation"
            className={`hidden items-center gap-0.5 rounded-full border p-1.5 backdrop-blur-[10px] transition-colors duration-300 md:flex ${
              scrolled
                ? "border-fg/15 bg-ink-950/80"
                : "border-fg/10 bg-ink-900/50"
            }`}
          >
            {navItems
              .filter((i) => i.id !== "contact")
              .map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-xs tracking-wide transition-colors duration-300 ${
                      isActive
                        ? "bg-fg/10 text-fg"
                        : "text-mute hover:bg-fg/5 hover:text-fg"
                    }`}
                  >
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-lime"
                        aria-hidden="true"
                      />
                    )}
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
              className="btn-ghost hidden !min-h-11 !px-5 lg:inline-flex"
            >
              <span>Resume</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="#contact" className="btn-lime hidden !min-h-11 !px-5 md:inline-flex">
              Contact
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label="Open navigation menu"
              className="btn-ghost !min-h-11 !px-4 md:hidden"
            >
              <span>Menu</span>
              <span aria-hidden="true" className="flex flex-col gap-[3px]">
                <span className="block h-px w-4 bg-fg" />
                <span className="block h-px w-2.5 self-end bg-lime" />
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
          className="menu-overlay fixed inset-0 z-50 flex flex-col justify-between bg-ink-950 px-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-fg/15 bg-ink-900/60">
              <Logo size={26} />
            </span>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="btn-ghost !min-h-11 !px-5"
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
                  className="nav-link-in flex min-h-16 items-center justify-between border-b border-fg/10 py-3 text-4xl font-light tracking-[-0.035em] text-fg transition-colors hover:text-lime"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-mute">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div
            className="nav-link-in flex flex-col gap-4 border-t border-fg/10 pt-5"
            style={{ animationDelay: "560ms" }}
          >
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="btn-lime"
            >
              <span>Download resume</span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-mute">
              <a
                href={`mailto:${contacts.email}`}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center hover:text-fg"
              >
                {contacts.email}
              </a>
              <div className="flex items-center gap-4">
                <a
                  href={contacts.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-fg"
                >
                  GitHub ↗
                </a>
                <a
                  href={contacts.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-fg"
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
