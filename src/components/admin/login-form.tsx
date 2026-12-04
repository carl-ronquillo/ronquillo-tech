"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type ActionResult } from "@/app/admin/actions";

export function LoginForm({ isConfigured }: { isConfigured: boolean }) {
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(loginAction, null);

  return (
    <div className="w-full max-w-md rounded-3xl border border-fg/15 bg-ink-900 p-6 sm:p-8">
      <div className="flex items-center justify-between font-mono text-xs tracking-[0.16em] text-mute uppercase">
        <span>Admin Access</span>
        <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
      </div>

      <h1 className="mt-3 font-display text-2xl font-light text-fg">
        Sign in
      </h1>
      <p className="mt-1.5 text-sm text-mute">
        Private content management for Carl Ronquillo&apos;s portfolio.
      </p>

      {!isConfigured && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-lime/40 bg-ink-800 p-4 text-xs leading-relaxed text-fg-soft"
        >
          Supabase environment variables are not configured yet. Set{" "}
          <code className="font-mono text-lime">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and{" "}
          <code className="font-mono text-lime">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          in <code className="font-mono">.env.local</code>.
        </div>
      )}

      {state && !state.ok && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-400/40 bg-red-950/40 p-3.5 text-sm text-red-200"
        >
          {state.error}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block font-mono text-xs tracking-wider text-fg-soft uppercase"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-2 min-h-11 w-full rounded-xl border border-fg/20 bg-ink-950 px-3.5 text-sm text-fg placeholder:text-mute/60"
            placeholder="carl@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block font-mono text-xs tracking-wider text-fg-soft uppercase"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-2 min-h-11 w-full rounded-xl border border-fg/20 bg-ink-950 px-3.5 text-sm text-fg placeholder:text-mute/60"
          />
        </div>

        <button
          type="submit"
          disabled={isPending || !isConfigured}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-fg px-6 font-mono text-xs font-medium tracking-wider text-ink-950 uppercase transition-colors hover:bg-fg-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-fg/10 pt-4 text-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-mono text-xs text-mute hover:text-fg"
        >
          ← Back to public portfolio
        </Link>
      </div>
    </div>
  );
}
