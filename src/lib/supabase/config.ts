export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return {
    url: url ?? "",
    anonKey: anonKey ?? "",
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
