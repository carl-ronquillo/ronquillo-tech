import { cacheTag } from "next/cache";
import { createPublicSupabaseClient } from "./supabase/public";
import type {
  Certificate,
  Contacts,
  Experience,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
} from "./types";

export const CACHE_TAGS = {
  profile: "portfolio:profile",
  contacts: "portfolio:contacts",
  settings: "portfolio:settings",
  projects: "portfolio:projects",
  skills: "portfolio:skills",
  certificates: "portfolio:certificates",
  experiences: "portfolio:experiences",
} as const;

const FALLBACK_PROFILE: Profile = {
  id: true,
  full_name: "Carl C. Ronquillo",
  headline: "Full-Stack Web Developer.",
  bio: "Fourth-year Computer Science student at Pamantasan ng Lungsod ng Pasig. I build full stack web apps and connect machine learning and LLM features to real interfaces.",
  location: "Pasig City, Philippines",
  photo_path: null,
  photo_alt: null,
  updated_at: new Date(0).toISOString(),
};

const FALLBACK_CONTACTS: Contacts = {
  id: true,
  email: "carlronquillo05@gmail.com",
  linkedin_url: "https://www.linkedin.com/in/carl-ronquillo",
  github_url: "https://github.com/carl-ronquillo",
  updated_at: new Date(0).toISOString(),
};

const FALLBACK_SETTINGS: SiteSettings = {
  id: true,
  show_experience: true,
  show_certificates: true,
  resume_path: null,
  resume_updated_at: null,
  updated_at: new Date(0).toISOString(),
};

export async function getPublicProfile(): Promise<Profile> {
  "use cache";
  cacheTag(CACHE_TAGS.profile);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return FALLBACK_PROFILE;

  const { data, error } = await supabase
    .from("profile")
    .select("id, full_name, headline, bio, location, photo_path, photo_alt, updated_at")
    .eq("id", true)
    .maybeSingle();

  if (error || !data) return FALLBACK_PROFILE;
  return data as Profile;
}

export async function getPublicContacts(): Promise<Contacts> {
  "use cache";
  cacheTag(CACHE_TAGS.contacts);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return FALLBACK_CONTACTS;

  const { data, error } = await supabase
    .from("contacts")
    .select("id, email, linkedin_url, github_url, updated_at")
    .eq("id", true)
    .maybeSingle();

  if (error || !data) return FALLBACK_CONTACTS;
  return data as Contacts;
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CACHE_TAGS.settings);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return FALLBACK_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("id, show_experience, show_certificates, resume_path, resume_updated_at, updated_at")
    .eq("id", true)
    .maybeSingle();

  if (error || !data) return FALLBACK_SETTINGS;
  return data as SiteSettings;
}

export async function getPublicProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(CACHE_TAGS.projects);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, slug, title, summary, details, highlights, role, start_date, end_date, is_ongoing, duration_label, team_type, team_size, team_members, tech_stack, repo_url, repo_is_private, live_url, cover_path, cover_alt, gallery_paths, demo_video_url, demo_video_path, is_visible, is_featured, sort_order, created_at, updated_at"
    )
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Project[];
}

export async function getPublicProjectBySlug(slug: string): Promise<{
  project: Project;
  index: number;
  prev: Pick<Project, "slug" | "title"> | null;
  next: Pick<Project, "slug" | "title"> | null;
} | null> {
  "use cache";
  cacheTag(CACHE_TAGS.projects);

  const projects = await getPublicProjects();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;

  const project = projects[idx]!;
  const prevItem = idx > 0 ? projects[idx - 1]! : null;
  const nextItem = idx < projects.length - 1 ? projects[idx + 1]! : null;

  return {
    project,
    index: idx,
    prev: prevItem ? { slug: prevItem.slug, title: prevItem.title } : null,
    next: nextItem ? { slug: nextItem.slug, title: nextItem.title } : null,
  };
}

export async function getPublicSkillCategories(): Promise<SkillCategory[]> {
  "use cache";
  cacheTag(CACHE_TAGS.skills);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const [{ data: categories }, { data: skills }] = await Promise.all([
    supabase
      .from("skill_categories")
      .select("id, name, sort_order")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("skills")
      .select("id, category_id, name, sort_order")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (!categories) return [];

  const skillsByCat = new Map<string, Skill[]>();
  for (const s of (skills ?? []) as Skill[]) {
    const list = skillsByCat.get(s.category_id) ?? [];
    list.push(s);
    skillsByCat.set(s.category_id, list);
  }

  return categories.map((c) => ({
    id: c.id as string,
    name: c.name as string,
    sort_order: c.sort_order as number,
    skills: skillsByCat.get(c.id as string) ?? [],
  }));
}

export async function getPublicCertificates(): Promise<Certificate[]> {
  "use cache";
  cacheTag(CACHE_TAGS.certificates);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("certificates")
    .select(
      "id, title, issuer, issued_on, credential_url, details, skills, is_visible, sort_order, created_at, updated_at"
    )
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Certificate[];
}

export async function getPublicExperiences(): Promise<Experience[]> {
  "use cache";
  cacheTag(CACHE_TAGS.experiences);

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("experiences")
    .select(
      "id, role, company, location, start_date, end_date, is_current, bullets, is_placeholder, is_visible, sort_order, created_at, updated_at"
    )
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Experience[];
}

export async function getPublicPortfolioData() {
  const [
    profile,
    contacts,
    settings,
    projects,
    skillCategories,
    certificates,
    experiences,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicContacts(),
    getPublicSiteSettings(),
    getPublicProjects(),
    getPublicSkillCategories(),
    getPublicCertificates(),
    getPublicExperiences(),
  ]);

  return {
    profile,
    contacts,
    settings,
    projects,
    skillCategories,
    certificates,
    experiences,
  };
}
