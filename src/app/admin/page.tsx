import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  Certificate,
  Contacts,
  Experience,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
} from "@/lib/types";

export default async function AdminPage() {
  const admin = await requireAdminPage();
  const supabase = await createServerSupabaseClient();

  const [
    { data: profileRow },
    { data: contactsRow },
    { data: settingsRow },
    { data: projectRows },
    { data: categoryRows },
    { data: skillRows },
    { data: certificateRows },
    { data: experienceRows },
  ] = await Promise.all([
    supabase.from("profile").select("*").eq("id", true).maybeSingle(),
    supabase.from("contacts").select("*").eq("id", true).maybeSingle(),
    supabase.from("site_settings").select("*").eq("id", true).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("skill_categories")
      .select("id, name, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("skills")
      .select("id, category_id, name, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("certificates")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("experiences")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const profile: Profile = (profileRow as Profile | null) ?? {
    id: true,
    full_name: "Carl C. Ronquillo",
    headline: "Full-Stack Web Developer.",
    bio: "Fourth-year Computer Science student at Pamantasan ng Lungsod ng Pasig.",
    location: "Pasig City, Philippines",
    photo_path: null,
    photo_alt: null,
    updated_at: new Date().toISOString(),
  };

  const contacts: Contacts = (contactsRow as Contacts | null) ?? {
    id: true,
    email: "carlronquillo05@gmail.com",
    linkedin_url: "https://www.linkedin.com/in/carl-ronquillo",
    github_url: "https://github.com/carl-ronquillo",
    updated_at: new Date().toISOString(),
  };

  const settings: SiteSettings = (settingsRow as SiteSettings | null) ?? {
    id: true,
    show_experience: true,
    show_certificates: true,
    resume_path: null,
    resume_updated_at: null,
    updated_at: new Date().toISOString(),
  };

  const skillsByCat = new Map<string, Skill[]>();
  for (const s of (skillRows ?? []) as Skill[]) {
    const arr = skillsByCat.get(s.category_id) ?? [];
    arr.push(s);
    skillsByCat.set(s.category_id, arr);
  }

  const skillCategories: SkillCategory[] = (categoryRows ?? []).map((c) => ({
    id: c.id as string,
    name: c.name as string,
    sort_order: c.sort_order as number,
    skills: skillsByCat.get(c.id as string) ?? [],
  }));

  return (
    <AdminShell
      adminEmail={admin.email}
      profile={profile}
      contacts={contacts}
      settings={settings}
      projects={(projectRows ?? []) as Project[]}
      skillCategories={skillCategories}
      certificates={(certificateRows ?? []) as Certificate[]}
      experiences={(experienceRows ?? []) as Experience[]}
    />
  );
}
