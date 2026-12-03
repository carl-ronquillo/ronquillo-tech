# Ronquillo Tech

Personal developer portfolio and content management system for **Carl C. Ronquillo**, a BS Computer Science student at Pamantasan ng Lungsod ng Pasig building full stack web applications with machine learning and LLM features.

## Stack

- **Framework:** Next.js 16 (App Router, React Server Components, TypeScript strict mode)
- **Styling:** Tailwind CSS v4 (CSS-first `@theme` tokens in `src/app/globals.css`, no `tailwind.config.js`)
- **Backend & Storage:** Supabase (Postgres, Auth, Storage, Row Level Security via `@supabase/ssr`)
- **Validation:** `zod` (pinned exact versions in `package.json`)
- **Deployment:** Vercel

## Architecture & Assumptions

- **Education** is fixed in code at `src/content/education.ts` (Pamantasan ng Lungsod ng Pasig, BS Computer Science, 2023 – Present) and is intentionally not editable from the admin dashboard.
- **Public Caching & Revalidation:** Public reads use a cookie-less anon Supabase client cached with Next.js `'use cache'` and `cacheTag`, updated on demand via `updateTag` and `revalidatePath` whenever the admin saves changes.
- **Fallback Behavior:** When Supabase environment variables are not yet configured locally, public pages fall back cleanly to placeholder/seed defaults so `npm run build` and local previews do not crash.
- **Seeded Project Stacks (to verify):** The initial tech stacks in `supabase/seed.sql` for *StudioSprint*, *Lumora*, *Bayt Al Qudra*, and *Alumni Employability Prediction Tracer Website* reflect resume entries and should be reviewed/refined in `/admin` if any exact library versions or tools changed.
- **No Contact Form / No Phone Number:** Contact is strictly via email (`mailto:`), LinkedIn, and GitHub.

## Supabase Setup (Step-by-Step)

1. **Create a Supabase project** at [supabase.com](https://supabase.com/).
2. **Run database migrations** in the Supabase SQL Editor (in order):
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_storage.sql`
3. **Seed initial content** by running `supabase/seed.sql` in the SQL Editor.
4. **Disable public sign-ups:**
   - In Supabase Dashboard → **Authentication → Providers → Email** (or **Sign In / Providers**), turn **Allow new users to sign up** OFF.
   - Verify built-in Auth rate limits are enabled under **Authentication → Rate Limits**.
5. **Create the single admin user manually:**
   - Go to **Authentication → Users → Add user → Create new user** and create Carl's account with email + strong password.
   - Copy the new user's `id` (UUID) and insert it into `public.admins` via SQL Editor:
     ```sql
     insert into public.admins (user_id) values ('YOUR_USER_UUID_HERE');
     ```
6. **Configure environment variables:**
   - Copy `.env.example` to `.env.local`.
   - Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings → API**.
   - Never use or expose the `service_role` key in app code.

## Local Development

```bash
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Vercel Deployment

1. Import `carl-ronquillo/ronquillo-tech` into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` (your production domain) in **Project Settings → Environment Variables**.
3. Deploy. Vercel enforces HTTPS and runs `npm run build`.

## Security

1. **Secrets:** Only `NEXT_PUBLIC_SUPABASE_URL` and the anon key reach client code; `service_role` is never used. `.env*` (except `.env.example`) is ignored by Git.
2. **Row Level Security:** Enabled on all tables and `storage.objects`. Anonymous users can read only `is_visible = true` rows (or singleton public tables) and cannot insert, update, or delete. Writes require `public.is_admin()`.
3. **Server-side Auth:** `src/proxy.ts` and `src/lib/auth.ts` verify `supabase.auth.getUser()` (never `getSession()`) and confirm membership in `public.admins` before rendering `/admin/*` or executing any Server Action.
4. **Input Validation:** Every Server Action validates input with `zod` using an explicit field allowlist and restricts URLs to `http:` / `https:`.
5. **Auth & Sessions:** Handled by Supabase Auth with `@supabase/ssr` (`httpOnly`, `secure`, `sameSite=lax` cookies). Sign-ups are disabled and login errors are generic.
6. **Injection & XSS:** Parameterized Supabase client queries only; no raw SQL strings and no `dangerouslySetInnerHTML`.
7. **File Uploads:** Server-side checks enforce MIME type, extension, size limits (5 MB images, 10 MB PDFs with `%PDF` magic-byte check, 50 MB videos), and random UUID filenames, mirrored in Supabase Storage bucket policies.
8. **Trimmed Responses:** Public queries select only needed public columns; admin IDs and auth metadata are never sent to public clients.
9. **Security Headers:** Configured in `next.config.ts` (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`).
10. **Dependencies:** Exact versions pinned; `npm audit` run before deployment.

## Author

**Carl C. Ronquillo**

- GitHub: [https://github.com/carl-ronquillo](https://github.com/carl-ronquillo)
- LinkedIn: [https://www.linkedin.com/in/carl-ronquillo-4491a8365/](https://www.linkedin.com/in/carl-ronquillo-4491a8365/)
