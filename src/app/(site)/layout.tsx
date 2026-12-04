import { TrailsFallback } from "@/components/trails-fallback";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
      >
        <TrailsFallback />
      </div>
      {children}
    </>
  );
}
