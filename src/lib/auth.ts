import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./supabase/server";
import { getSupabaseConfig } from "./supabase/config";

export interface AdminContext {
  userId: string;
  email: string;
}

/**
 * Verifies the current request has an authenticated Supabase user
 * (via getUser(), never getSession()) who is listed in public.admins.
 * Returns null if unauthenticated or not an admin.
 */
export async function getAdminContext(): Promise<AdminContext | null> {
  if (!getSupabaseConfig().isConfigured) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
  };
}

/**
 * For Server Components under /admin: redirects to /admin/login if not an admin.
 */
export async function requireAdminPage(): Promise<AdminContext> {
  const ctx = await getAdminContext();
  if (!ctx) {
    redirect("/admin/login");
  }
  return ctx;
}

/**
 * For Server Actions: throws an Error if not an authenticated admin.
 */
export async function requireAdminAction(): Promise<AdminContext> {
  const ctx = await getAdminContext();
  if (!ctx) {
    throw new Error("Unauthorized: admin session required.");
  }
  return ctx;
}
