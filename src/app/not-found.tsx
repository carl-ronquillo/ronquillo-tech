import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-navy-950 px-6 text-center text-cream-50"
    >
      <span className="font-mono text-xs tracking-[0.18em] text-amber uppercase">
        404 / Not Found
      </span>
      <h1 className="mt-4 font-display text-3xl font-light tracking-[-0.02em] sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-haze sm:text-base">
        The page you requested does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5"
      >
        <span>Return home</span>
        <span aria-hidden="true">↗</span>
      </Link>
    </main>
  );
}
