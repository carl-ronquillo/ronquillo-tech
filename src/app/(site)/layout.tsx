import { LightTrails } from "@/components/light-trails";
import { Preloader } from "@/components/preloader";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <LightTrails />
      <Preloader />
      {children}
    </>
  );
}
