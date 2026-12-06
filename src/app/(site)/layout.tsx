import { Suspense } from "react";
import { IntroReveal } from "@/components/intro-reveal";
import { MotionLayer } from "@/components/motion-layer";
import { getPublicPortfolioData } from "@/lib/data";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { contacts, settings, experiences, certificates } =
    await getPublicPortfolioData();

  return (
    <>
      <IntroReveal />
      <Suspense fallback={null}>
        <MotionLayer
          showExperience={settings.show_experience && experiences.length > 0}
          showCertificates={settings.show_certificates && certificates.length > 0}
          email={contacts.email}
          githubUrl={contacts.github_url}
          linkedinUrl={contacts.linkedin_url}
        />
      </Suspense>
      <div className="site-content flex flex-1 flex-col">{children}</div>
    </>
  );
}
