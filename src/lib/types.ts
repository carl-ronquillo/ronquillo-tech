export interface SiteSettings {
  id: boolean;
  show_experience: boolean;
  show_certificates: boolean;
  resume_path: string | null;
  resume_updated_at: string | null;
  updated_at: string;
}

export interface Profile {
  id: boolean;
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  photo_path: string | null;
  photo_alt: string | null;
  updated_at: string;
}

export interface Contacts {
  id: boolean;
  email: string;
  linkedin_url: string;
  github_url: string;
  updated_at: string;
}

export type TeamType = "solo" | "team";

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  details: string;
  highlights: string[];
  role: string;
  start_date: string | null;
  end_date: string | null;
  is_ongoing: boolean;
  duration_label: string | null;
  team_type: TeamType;
  team_size: number;
  team_members: string[];
  tech_stack: string[];
  repo_url: string | null;
  repo_is_private: boolean;
  live_url: string | null;
  cover_path: string | null;
  cover_alt: string | null;
  gallery_paths: string[];
  demo_video_url: string | null;
  demo_video_path: string | null;
  is_visible: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  sort_order: number;
}

export interface SkillCategory {
  id: string;
  name: string;
  sort_order: number;
  skills: Skill[];
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  issued_on: string | null;
  credential_url: string | null;
  details: string;
  skills: string[];
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  bullets: string[];
  is_placeholder: boolean;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
