import { NextResponse } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getPublicStorageUrl } from "@/lib/supabase/config";

export async function GET() {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return new NextResponse("Resume is not configured yet.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { data } = await supabase
    .from("site_settings")
    .select("resume_path")
    .eq("id", true)
    .maybeSingle();

  const resumeUrl = getPublicStorageUrl("resume", data?.resume_path);
  if (!resumeUrl) {
    return new NextResponse("Resume has not been uploaded yet.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const upstream = await fetch(resumeUrl, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return new NextResponse("Unable to retrieve resume.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="Carl_Ronquillo_Resume.pdf"',
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
