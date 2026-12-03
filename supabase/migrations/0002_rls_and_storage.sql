-- ============================================================================
-- 0002_rls_and_storage.sql
-- Row Level Security policies and Storage buckets/policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper: is_admin()
-- Checks whether the current authenticated user is in public.admins.
-- SECURITY DEFINER so RLS on public.admins does not block policy evaluation.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Enable RLS on all tables
-- ----------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.profile enable row level security;
alter table public.contacts enable row level security;
alter table public.projects enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.certificates enable row level security;
alter table public.experiences enable row level security;

-- ----------------------------------------------------------------------------
-- Admins policies (read own row only; writes only via SQL/Dashboard)
-- ----------------------------------------------------------------------------
create policy "Admins can read own membership"
  on public.admins for select
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Singleton public-read / admin-write tables
-- ----------------------------------------------------------------------------
create policy "Public read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admin write site_settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read profile"
  on public.profile for select
  to anon, authenticated
  using (true);

create policy "Admin write profile"
  on public.profile for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read contacts"
  on public.contacts for select
  to anon, authenticated
  using (true);

create policy "Admin write contacts"
  on public.contacts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Skill categories & skills (public read, admin write)
-- ----------------------------------------------------------------------------
create policy "Public read skill_categories"
  on public.skill_categories for select
  to anon, authenticated
  using (true);

create policy "Admin write skill_categories"
  on public.skill_categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

create policy "Admin write skills"
  on public.skills for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Projects, Certificates, Experiences (public read visible only, admin full)
-- ----------------------------------------------------------------------------
create policy "Public read visible projects"
  on public.projects for select
  to anon, authenticated
  using (is_visible = true or public.is_admin());

create policy "Admin write projects"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read visible certificates"
  on public.certificates for select
  to anon, authenticated
  using (is_visible = true or public.is_admin());

create policy "Admin write certificates"
  on public.certificates for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read visible experiences"
  on public.experiences for select
  to anon, authenticated
  using (is_visible = true or public.is_admin());

create policy "Admin write experiences"
  on public.experiences for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Storage buckets: "media" and "resume"
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800, -- 50 MB max (videos up to 50MB; images enforced at 5MB on server)
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resume',
  'resume',
  true,
  10485760, -- 10 MB max
  array['application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies
create policy "Public read media and resume objects"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('media', 'resume'));

create policy "Admin insert media and resume objects"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('media', 'resume')
    and public.is_admin()
  );

create policy "Admin update media and resume objects"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('media', 'resume')
    and public.is_admin()
  )
  with check (
    bucket_id in ('media', 'resume')
    and public.is_admin()
  );

create policy "Admin delete media and resume objects"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('media', 'resume')
    and public.is_admin()
  );
