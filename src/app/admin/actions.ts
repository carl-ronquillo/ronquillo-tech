"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { requireAdminAction } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/data";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  certificateSchema,
  contactsSchema,
  experienceSchema,
  getSafeExtension,
  IMAGE_EXTENSIONS,
  IMAGE_MIME_TYPES,
  isPdfMagicBytes,
  loginSchema,
  MAX_IMAGE_BYTES,
  MAX_RESUME_BYTES,
  MAX_VIDEO_BYTES,
  profileSchema,
  projectSchema,
  RESUME_EXTENSIONS,
  RESUME_MIME_TYPES,
  siteSettingsVisibilitySchema,
  skillCategorySchema,
  skillSchema,
  VIDEO_EXTENSIONS,
  VIDEO_MIME_TYPES,
} from "@/lib/validation";

export type ActionResult<T = undefined> =
  | { ok: true; message: string; data?: T }
  | { ok: false; error: string };

function revalidateAllPublic() {
  updateTag(CACHE_TAGS.profile);
  updateTag(CACHE_TAGS.contacts);
  updateTag(CACHE_TAGS.settings);
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.skills);
  updateTag(CACHE_TAGS.certificates);
  updateTag(CACHE_TAGS.experiences);
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/sitemap.xml");
}

async function uploadValidatedFile(
  bucket: "media" | "resume",
  file: File,
  kind: "image" | "video" | "pdf"
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const ext = getSafeExtension(file.name);

  if (kind === "image") {
    if (!IMAGE_MIME_TYPES.has(file.type) || !IMAGE_EXTENSIONS.has(ext)) {
      return {
        ok: false,
        error: "Images must be JPEG, PNG, or WebP.",
      };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image must be 5 MB or smaller." };
    }
  } else if (kind === "video") {
    if (!VIDEO_MIME_TYPES.has(file.type) || !VIDEO_EXTENSIONS.has(ext)) {
      return {
        ok: false,
        error: "Videos must be MP4 or WebM.",
      };
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return { ok: false, error: "Video must be 50 MB or smaller." };
    }
  } else {
    if (!RESUME_MIME_TYPES.has(file.type) || !RESUME_EXTENSIONS.has(ext)) {
      return { ok: false, error: "Resume must be a PDF file." };
    }
    if (file.size > MAX_RESUME_BYTES) {
      return { ok: false, error: "Resume PDF must be 10 MB or smaller." };
    }
    const validMagic = await isPdfMagicBytes(file);
    if (!validMagic) {
      return { ok: false, error: "File does not appear to be a valid PDF." };
    }
  }

  const supabase = await createServerSupabaseClient();
  const path = `${randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    return { ok: false, error: `Upload failed: ${error.message}` };
  }

  return { ok: true, path };
}

// ============================================================================
// Auth Actions
// ============================================================================
export async function loginAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!getSupabaseConfig().isConfigured) {
    return {
      ok: false,
      error: "Supabase environment variables are not configured yet.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { ok: false, error: "Invalid email or password." };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { ok: false, error: "Invalid email or password." };
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    return { ok: false, error: "Invalid email or password." };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  if (getSupabaseConfig().isConfigured) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

// ============================================================================
// Profile Actions
// ============================================================================
export async function updateProfileAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = profileSchema.safeParse({
    full_name: formData.get("full_name"),
    headline: formData.get("headline"),
    bio: formData.get("bio"),
    location: formData.get("location"),
    photo_alt: formData.get("photo_alt"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile input.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data: current } = await supabase
    .from("profile")
    .select("photo_path")
    .eq("id", true)
    .maybeSingle();

  let nextPhotoPath = (current?.photo_path as string | null) ?? null;
  const removePhoto = formData.get("remove_photo") === "true";
  const photoFile = formData.get("photo_file");

  if (removePhoto && nextPhotoPath) {
    await supabase.storage.from("media").remove([nextPhotoPath]);
    nextPhotoPath = null;
  }

  if (photoFile instanceof File && photoFile.size > 0) {
    const uploaded = await uploadValidatedFile("media", photoFile, "image");
    if (!uploaded.ok) return uploaded;
    if (nextPhotoPath) {
      await supabase.storage.from("media").remove([nextPhotoPath]);
    }
    nextPhotoPath = uploaded.path;
  }

  const { error } = await supabase
    .from("profile")
    .update({
      full_name: parsed.data.full_name,
      headline: parsed.data.headline,
      bio: parsed.data.bio,
      location: parsed.data.location,
      photo_alt: parsed.data.photo_alt,
      photo_path: nextPhotoPath,
    })
    .eq("id", true);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CACHE_TAGS.profile);
  revalidatePath("/");
  return { ok: true, message: "Profile updated." };
}

// ============================================================================
// Contacts Actions
// ============================================================================
export async function updateContactsAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = contactsSchema.safeParse({
    email: formData.get("email"),
    linkedin_url: formData.get("linkedin_url"),
    github_url: formData.get("github_url"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid contact fields.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("contacts")
    .update({
      email: parsed.data.email,
      linkedin_url: parsed.data.linkedin_url,
      github_url: parsed.data.github_url,
    })
    .eq("id", true);

  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.contacts);
  revalidatePath("/");
  return { ok: true, message: "Contacts updated." };
}

// ============================================================================
// Site Settings & Resume Actions
// ============================================================================
export async function updateSectionVisibilityAction(input: {
  show_experience: boolean;
  show_certificates: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = siteSettingsVisibilitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid visibility settings." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", true);

  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.settings);
  revalidatePath("/");
  return { ok: true, message: "Section visibility updated." };
}

export async function uploadResumeAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const file = formData.get("resume_file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Select a PDF file to upload." };
  }

  const uploaded = await uploadValidatedFile("resume", file, "pdf");
  if (!uploaded.ok) return uploaded;

  const supabase = await createServerSupabaseClient();
  const { data: current } = await supabase
    .from("site_settings")
    .select("resume_path")
    .eq("id", true)
    .maybeSingle();

  const oldPath = (current?.resume_path as string | null) ?? null;

  const { error } = await supabase
    .from("site_settings")
    .update({
      resume_path: uploaded.path,
      resume_updated_at: new Date().toISOString(),
    })
    .eq("id", true);

  if (error) {
    await supabase.storage.from("resume").remove([uploaded.path]);
    return { ok: false, error: error.message };
  }

  if (oldPath) {
    await supabase.storage.from("resume").remove([oldPath]);
  }

  updateTag(CACHE_TAGS.settings);
  revalidatePath("/");
  revalidatePath("/resume.pdf");
  return { ok: true, message: "Resume uploaded. /resume.pdf now serves the latest file." };
}

// ============================================================================
// Projects Actions
// ============================================================================
export async function saveProjectAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const rawId = formData.get("id");
  const projectId = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;

  const parseJsonArray = (val: FormDataEntryValue | null): string[] => {
    if (typeof val !== "string" || !val.trim()) return [];
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed)
        ? parsed.map((item) => String(item).trim()).filter(Boolean)
        : [];
    } catch {
      return val
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  };

  const parsed = projectSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    details: formData.get("details") ?? "",
    highlights: parseJsonArray(formData.get("highlights")),
    role: formData.get("role"),
    start_date: formData.get("start_date") ?? "",
    end_date: formData.get("end_date") ?? "",
    is_ongoing: formData.get("is_ongoing") === "true",
    duration_label: formData.get("duration_label") ?? "",
    team_type: formData.get("team_type") ?? "solo",
    team_size: formData.get("team_size") ?? 1,
    team_members: parseJsonArray(formData.get("team_members")),
    tech_stack: parseJsonArray(formData.get("tech_stack")),
    repo_url: formData.get("repo_url") ?? "",
    repo_is_private: formData.get("repo_is_private") === "true",
    live_url: formData.get("live_url") ?? "",
    cover_alt: formData.get("cover_alt") ?? "",
    demo_video_url: formData.get("demo_video_url") ?? "",
    is_visible: formData.get("is_visible") === "true",
    is_featured: formData.get("is_featured") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid project fields.",
    };
  }

  const supabase = await createServerSupabaseClient();

  let existingCover: string | null = null;
  let existingGallery: string[] = [];
  let existingVideoPath: string | null = null;

  if (projectId) {
    const { data: existing } = await supabase
      .from("projects")
      .select("cover_path, gallery_paths, demo_video_path")
      .eq("id", projectId)
      .maybeSingle();

    existingCover = (existing?.cover_path as string | null) ?? null;
    existingGallery = (existing?.gallery_paths as string[]) ?? [];
    existingVideoPath = (existing?.demo_video_path as string | null) ?? null;
  }

  // Cover image handling
  let nextCover = existingCover;
  if (formData.get("remove_cover") === "true" && nextCover) {
    await supabase.storage.from("media").remove([nextCover]);
    nextCover = null;
  }
  const coverFile = formData.get("cover_file");
  if (coverFile instanceof File && coverFile.size > 0) {
    const uploaded = await uploadValidatedFile("media", coverFile, "image");
    if (!uploaded.ok) return uploaded;
    if (nextCover) await supabase.storage.from("media").remove([nextCover]);
    nextCover = uploaded.path;
  }

  // Gallery handling (keep remaining existing paths + append new uploads)
  const keptGallery = parseJsonArray(formData.get("kept_gallery_paths")).filter(
    (path) => existingGallery.includes(path)
  );
  const removedGallery = existingGallery.filter((p) => !keptGallery.includes(p));
  if (removedGallery.length > 0) {
    await supabase.storage.from("media").remove(removedGallery);
  }
  const nextGallery = [...keptGallery];
  const galleryFiles = formData.getAll("gallery_files");
  for (const item of galleryFiles) {
    if (item instanceof File && item.size > 0) {
      const uploaded = await uploadValidatedFile("media", item, "image");
      if (!uploaded.ok) return uploaded;
      nextGallery.push(uploaded.path);
    }
  }

  // Video file handling
  let nextVideoPath = existingVideoPath;
  if (formData.get("remove_video_file") === "true" && nextVideoPath) {
    await supabase.storage.from("media").remove([nextVideoPath]);
    nextVideoPath = null;
  }
  const videoFile = formData.get("demo_video_file");
  if (videoFile instanceof File && videoFile.size > 0) {
    const uploaded = await uploadValidatedFile("media", videoFile, "video");
    if (!uploaded.ok) return uploaded;
    if (nextVideoPath) {
      await supabase.storage.from("media").remove([nextVideoPath]);
    }
    nextVideoPath = uploaded.path;
  }

  const payload = {
    ...parsed.data,
    cover_path: nextCover,
    gallery_paths: nextGallery,
    demo_video_path: nextVideoPath,
  };

  if (projectId) {
    const { error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", projectId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data: maxRow } = await supabase
      .from("projects")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextOrder = ((maxRow?.sort_order as number | undefined) ?? 0) + 1;

    const { error } = await supabase
      .from("projects")
      .insert({ ...payload, sort_order: nextOrder });
    if (error) return { ok: false, error: error.message };
  }

  revalidateAllPublic();
  return {
    ok: true,
    message: projectId ? "Project updated." : "Project created.",
  };
}

export async function toggleProjectFlagAction(
  id: string,
  field: "is_visible" | "is_featured",
  value: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("projects")
    .update({ [field]: value })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidateAllPublic();
  return { ok: true, message: "Project updated." };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("cover_path, gallery_paths, demo_video_path")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  const filesToDelete = [
    existing?.cover_path as string | null,
    existing?.demo_video_path as string | null,
    ...((existing?.gallery_paths as string[] | null) ?? []),
  ].filter((p): p is string => Boolean(p));

  if (filesToDelete.length > 0) {
    await supabase.storage.from("media").remove(filesToDelete);
  }

  revalidateAllPublic();
  return { ok: true, message: "Project deleted." };
}

export async function reorderItemsAction(
  table: "projects" | "skill_categories" | "skills" | "certificates" | "experiences",
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  for (let i = 0; i < orderedIds.length; i++) {
    const id = orderedIds[i]!;
    const { error } = await supabase
      .from(table)
      .update({ sort_order: i + 1 })
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
  }

  revalidateAllPublic();
  return { ok: true, message: "Order updated." };
}

// ============================================================================
// Skills Actions
// ============================================================================
export async function createSkillCategoryAction(
  name: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = skillCategorySchema.safeParse({ name });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid category name.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data: maxRow } = await supabase
    .from("skill_categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("skill_categories").insert({
    name: parsed.data.name,
    sort_order: ((maxRow?.sort_order as number | undefined) ?? 0) + 1,
  });

  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.skills);
  revalidatePath("/");
  return { ok: true, message: "Category added." };
}

export async function renameSkillCategoryAction(
  id: string,
  name: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = skillCategorySchema.safeParse({ name });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid category name.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("skill_categories")
    .update({ name: parsed.data.name })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.skills);
  revalidatePath("/");
  return { ok: true, message: "Category renamed." };
}

export async function deleteSkillCategoryAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("skill_categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.skills);
  revalidatePath("/");
  return { ok: true, message: "Category deleted." };
}

export async function createSkillAction(
  categoryId: string,
  name: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const parsed = skillSchema.safeParse({ category_id: categoryId, name });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid skill.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data: maxRow } = await supabase
    .from("skills")
    .select("sort_order")
    .eq("category_id", parsed.data.category_id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("skills").insert({
    category_id: parsed.data.category_id,
    name: parsed.data.name,
    sort_order: ((maxRow?.sort_order as number | undefined) ?? 0) + 1,
  });

  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.skills);
  revalidatePath("/");
  return { ok: true, message: "Skill added." };
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.skills);
  revalidatePath("/");
  return { ok: true, message: "Skill deleted." };
}

// ============================================================================
// Certificates Actions
// ============================================================================
export async function saveCertificateAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const rawId = formData.get("id");
  const certId = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;

  const rawSkills = String(formData.get("skills") ?? "");
  const skills = rawSkills
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = certificateSchema.safeParse({
    title: formData.get("title"),
    issuer: formData.get("issuer"),
    issued_on: formData.get("issued_on") ?? "",
    credential_url: formData.get("credential_url") ?? "",
    details: formData.get("details") ?? "",
    skills,
    is_visible: formData.get("is_visible") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid certificate fields.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (certId) {
    const { error } = await supabase
      .from("certificates")
      .update(parsed.data)
      .eq("id", certId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data: maxRow } = await supabase
      .from("certificates")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("certificates").insert({
      ...parsed.data,
      sort_order: ((maxRow?.sort_order as number | undefined) ?? 0) + 1,
    });
    if (error) return { ok: false, error: error.message };
  }

  updateTag(CACHE_TAGS.certificates);
  revalidatePath("/");
  return {
    ok: true,
    message: certId ? "Certificate updated." : "Certificate added.",
  };
}

export async function deleteCertificateAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("certificates").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.certificates);
  revalidatePath("/");
  return { ok: true, message: "Certificate deleted." };
}

// ============================================================================
// Experiences Actions
// ============================================================================
export async function saveExperienceAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const rawId = formData.get("id");
  const expId = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;

  const rawBullets = String(formData.get("bullets") ?? "");
  const bullets = rawBullets
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = experienceSchema.safeParse({
    role: formData.get("role"),
    company: formData.get("company"),
    location: formData.get("location") ?? "",
    start_date: formData.get("start_date") ?? "",
    end_date: formData.get("end_date") ?? "",
    is_current: formData.get("is_current") === "true",
    bullets,
    is_placeholder: formData.get("is_placeholder") === "true",
    is_visible: formData.get("is_visible") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid experience fields.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (expId) {
    const { error } = await supabase
      .from("experiences")
      .update(parsed.data)
      .eq("id", expId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data: maxRow } = await supabase
      .from("experiences")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("experiences").insert({
      ...parsed.data,
      sort_order: ((maxRow?.sort_order as number | undefined) ?? 0) + 1,
    });
    if (error) return { ok: false, error: error.message };
  }

  updateTag(CACHE_TAGS.experiences);
  revalidatePath("/");
  return {
    ok: true,
    message: expId ? "Experience updated." : "Experience added.",
  };
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("experiences").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  updateTag(CACHE_TAGS.experiences);
  revalidatePath("/");
  return { ok: true, message: "Experience deleted." };
}
