"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";

/**
 * Minimal, crisp one-time page-visit reveal.
 * Renders immediately on initial arrival (no flash of hero), draws the square
 * CR monogram + hairline, wipes upward with a lime trailing edge, then unmounts
 * cleanly and marks the document so in-app navigation never replays or delays it.
 */
export function IntroReveal() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const finish = () => {
      document.documentElement.dataset.introDone = "true";
      setDone(true);
    };

    const timer = window.setTimeout(finish, 1600);
    return () => window.clearTimeout(timer);
  }, []);

  if (done) return null;

  return (
    <div
      className="intro-reveal"
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          document.documentElement.dataset.introDone = "true";
          setDone(true);
        }
      }}
    >
      <div className="intro-tile">
        <span className="intro-corner intro-corner-tl" />
        <span className="intro-corner intro-corner-tr" />
        <span className="intro-corner intro-corner-bl" />
        <span className="intro-corner intro-corner-br" />
        <Logo size={64} />
      </div>
      <span className="intro-line" />
    </div>
  );
}
