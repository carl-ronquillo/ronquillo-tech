import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-ink-950 px-6 text-center text-fg"
    >
      <Logo size={64} animated />
      <p className="eyebrow mt-8">404 / Not found</p>
      <h1 className="mt-5 text-4xl leading-[1.02] font-light tracking-[-0.035em] sm:text-6xl">
        This page <span className="em">drifted</span> away
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-mute sm:text-base">
        The page you requested does not exist or has been moved.
      </p>
      <Link href="/" className="btn-lime mt-9">
        <span>Return home</span>
        <span aria-hidden="true">↗</span>
      </Link>
    </main>
  );
}
