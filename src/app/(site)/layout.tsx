import { LightTrails } from "@/components/light-trails";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <LightTrails />
      {children}
    </>
  );
}
