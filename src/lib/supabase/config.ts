function normalizeSupabaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim().replace(/^['"]|['"]$/g, "");
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
}

export function getSupabaseConfig() {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "")
    .trim()
    .replace(/^['"]|['"]$/g, "");

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}

export function getPublicStorageUrl(
  bucket: "media" | "resume",
  path: string | null | undefined
): string | null {
  if (!path) return null;
  const { url } = getSupabaseConfig();
  if (!url) return null;
  const cleanUrl = url.replace(/\/+$/, "");
  const cleanPath = path.replace(/^\/+/, "");
  return `${cleanUrl}/storage/v1/object/public/${bucket}/${cleanPath}`;
}
