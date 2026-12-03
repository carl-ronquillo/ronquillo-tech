-- ============================================================================
-- 0001_initial_schema.sql
-- Ronquillo Tech Portfolio — Initial Database Schema
-- ============================================================================

-- Ensure pgcrypto / gen_random_uuid is available
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Updated-at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Admins table (single-admin allowlist linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Site Settings (singleton)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  show_experience boolean not null default true,
  show_certificates boolean not null default true,
  resume_path text,
  resume_updated_at timestamptz,
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Profile (singleton)
-- ----------------------------------------------------------------------------
create table if not exists public.profile (
  id boolean primary key default true check (id = true),
  full_name text not null,
  headline text not null,
  bio text not null,
  location text not null,
  photo_path text,
  photo_alt text,
  updated_at timestamptz not null default now()
);

create trigger trg_profile_updated_at
  before update on public.profile
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Contacts (singleton)
-- ----------------------------------------------------------------------------
create table if not exists public.contacts (
  id boolean primary key default true check (id = true),
  email text not null,
  linkedin_url text not null,
  github_url text not null,
  updated_at timestamptz not null default now()
);

create trigger trg_contacts_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  details text not null default '',
  highlights text[] not null default '{}',
  role text not null,
  start_date text,
  end_date text,
  is_ongoing boolean not null default false,
  duration_label text,
  team_type text not null default 'solo' check (team_type in ('solo', 'team')),
  team_size int not null default 1 check (team_size >= 1),
  team_members text[] not null default '{}',
  tech_stack text[] not null default '{}',
  repo_url text,
  repo_is_private boolean not null default false,
  live_url text,
  cover_path text,
  cover_alt text,
  gallery_paths text[] not null default '{}',
  demo_video_url text,
  demo_video_path text,
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_visible_sort
  on public.projects (is_visible, sort_order asc, created_at desc);

create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Skill Categories & Skills
-- ----------------------------------------------------------------------------
create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_skill_categories_sort
  on public.skill_categories (sort_order asc, created_at asc);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_skills_category_sort
  on public.skills (category_id, sort_order asc, created_at asc);

-- ----------------------------------------------------------------------------
-- Certificates
-- ----------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  issued_on text,
  credential_url text,
  details text not null default '',
  skills text[] not null default '{}',
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_certificates_visible_sort
  on public.certificates (is_visible, sort_order asc, created_at desc);

create trigger trg_certificates_updated_at
  before update on public.certificates
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Experiences
-- ----------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text not null,
  location text,
  start_date text,
  end_date text,
  is_current boolean not null default false,
  bullets text[] not null default '{}',
  is_placeholder boolean not null default false,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_experiences_visible_sort
  on public.experiences (is_visible, sort_order asc, created_at desc);

create trigger trg_experiences_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();
