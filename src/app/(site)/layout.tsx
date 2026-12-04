import { Suspense } from "react";
import { MotionLayer } from "@/components/motion-layer";
import { getPublicProfile } from "@/lib/data";
import { getPublicStorageUrl } from "@/lib/supabase/config";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getPublicProfile();
  const slideImageUrl = getPublicStorageUrl("media", profile.photo_path);

  return (
    <>
      <Suspense fallback={null}>
        <MotionLayer slideImageUrl={slideImageUrl} />
      </Suspense>
      <div className="site-content flex flex-1 flex-col">{children}</div>
    </>
  );
}
