import { z } from "zod";

/**
 * Validate http/https URLs only (blocks javascript:, data:, etc.).
 */
export const httpUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL.")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https." }
  );

export const optionalHttpUrlSchema = z
  .union([z.literal(""), httpUrlSchema])
  .transform((val) => (val === "" ? null : val))
  .nullable();

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(100, "Slug must be at most 100 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must use lowercase letters, numbers, and hyphens only."
  );

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120),
  headline: z.string().trim().min(4, "Headline is required.").max(200),
  bio: z.string().trim().min(10, "Bio must be at least 10 characters.").max(1000),
  location: z.string().trim().min(2, "Location is required.").max(120),
  photo_alt: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const contactsSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(160),
  linkedin_url: httpUrlSchema,
  github_url: httpUrlSchema,
});

export const siteSettingsVisibilitySchema = z.object({
  show_experience: z.boolean(),
  show_certificates: z.boolean(),
});

export const projectSchema = z
  .object({
    title: z.string().trim().min(2, "Title is required.").max(160),
    slug: slugSchema,
    summary: z.string().trim().min(10, "Summary is required.").max(360),
    details: z.string().trim().max(8000).default(""),
    highlights: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
    role: z.string().trim().min(2, "Role is required.").max(120),
    start_date: z
      .string()
      .trim()
      .max(40)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    end_date: z
      .string()
      .trim()
      .max(40)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    is_ongoing: z.boolean().default(false),
    duration_label: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    team_type: z.enum(["solo", "team"]).default("solo"),
    team_size: z.coerce.number().int().min(1).max(50).default(1),
    team_members: z.array(z.string().trim().min(1).max(120)).max(25).default([]),
    tech_stack: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
    repo_url: optionalHttpUrlSchema.optional().default(null),
    repo_is_private: z.boolean().default(false),
    live_url: optionalHttpUrlSchema.optional().default(null),
    cover_alt: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    demo_video_url: optionalHttpUrlSchema.optional().default(null),
    is_visible: z.boolean().default(true),
    is_featured: z.boolean().default(false),
  })
  .refine((data) => data.team_type === "solo" || data.team_size >= 2, {
    message: "Team projects must have a team size of at least 2.",
    path: ["team_size"],
  });

export const skillCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required.").max(80),
});

export const skillSchema = z.object({
  category_id: z.string().uuid("Invalid category."),
  name: z.string().trim().min(1, "Skill name is required.").max(80),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(180),
  issuer: z.string().trim().min(2, "Issuer is required.").max(140),
  issued_on: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  credential_url: optionalHttpUrlSchema.optional().default(null),
  details: z.string().trim().max(1000).default(""),
  skills: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  is_visible: z.boolean().default(true),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(2, "Role is required.").max(140),
  company: z.string().trim().min(2, "Company is required.").max(140),
  location: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  start_date: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  end_date: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  is_current: z.boolean().default(false),
  bullets: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  is_placeholder: z.boolean().default(false),
  is_visible: z.boolean().default(true),
});

// ----------------------------------------------------------------------------
// File upload validation constants & helpers
// ----------------------------------------------------------------------------
export const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
export const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const VIDEO_MIME_TYPES = new Set(["video/mp4", "video/webm"]);
export const VIDEO_EXTENSIONS = new Set(["mp4", "webm"]);
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export const RESUME_MIME_TYPES = new Set(["application/pdf"]);
export const RESUME_EXTENSIONS = new Set(["pdf"]);
export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

export function getSafeExtension(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] ?? "" : "";
}

export async function isPdfMagicBytes(file: File): Promise<boolean> {
  const slice = file.slice(0, 5);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  // "%PDF-" = 0x25 0x50 0x44 0x46 0x2D
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  );
}
