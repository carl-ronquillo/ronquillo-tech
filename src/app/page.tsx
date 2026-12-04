import Image from "next/image";
import Link from "next/link";
import { HeroShader } from "@/components/hero-shader";
import { GitHubMark, LinkedInMark, OrbitBackdrop } from "@/components/icons";
import { Marquee } from "@/components/marquee";
import {
  CountUp,
  Magnetic,
  Reveal,
  ScrollProgress,
  TiltCard,
} from "@/components/motion";
import { ProjectMedia } from "@/components/project-media";
import { SectionHeader } from "@/components/section-header";
import { SiteNav } from "@/components/site-nav";
import { Stories, type StoryItem } from "@/components/stories";
import { getPublicPortfolioData } from "@/lib/data";
import { formatDuration, formatIndexCode } from "@/lib/format";
import { getPublicStorageUrl } from "@/lib/supabase/config";

type PortfolioData = Awaited<ReturnType<typeof getPublicPortfolioData>>;
type ProjectT = PortfolioData["projects"][number];

function Words({
  text,
  baseDelay = 0,
  step = 110,
}: {
  text: string;
  baseDelay?: number;
  step?: number;
}) {
  return (
    <span aria-label={text}>
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <span className="word-mask">
            <span
              className="word"
              style={{ animationDelay: `${baseDelay + i * step}ms` }}
            >
              {word}
            </span>
          </span>
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export default async function HomePage() {
  const {
    profile,
    contacts,
    settings,
    projects,
    skillCategories,
    certificates,
    experiences,
  } = await getPublicPortfolioData();

  const showExperience = settings.show_experience && experiences.length > 0;
  const showCertificates = settings.show_certificates && certificates.length > 0;
  const showBackground = showExperience || showCertificates;

  const featuredProjects = (() => {
    const featured = projects.filter((p) => p.is_featured);
    const rest = projects.filter((p) => !p.is_featured);
    return [...featured, ...rest].slice(0, 2);
  })();

  const profilePhotoUrl = getPublicStorageUrl("media", profile.photo_path);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app";

  const allSkills = skillCategories.flatMap((c) => c.skills.map((s) => s.name));
  const half = Math.ceil(allSkills.length / 2);
  const rowOne = allSkills.slice(0, half);
  const rowTwo = allSkills.slice(half);

  const stories: StoryItem[] = projects.map((p, i) => ({
    id: p.id,
    slug: p.slug,
    code: formatIndexCode("PRJ", i),
    title: p.title,
    shortTitle: (p.title.split(":")[0] ?? p.title).trim(),
    summary: p.summary,
    role: p.role,
    duration: formatDuration(p),
    tech: p.tech_stack.slice(0, 6),
    coverUrl: getPublicStorageUrl("media", p.cover_path),
    coverAlt: p.cover_alt ?? p.title,
  }));

  // Dynamic section numbering
  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  const workNum = num();
  const aboutNum = num();
  const backgroundNum = showBackground ? num() : "";
  const contactNum = num();

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.full_name,
    url: siteUrl,
    email: `mailto:${contacts.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Pamantasan ng Lungsod ng Pasig",
    },
    sameAs: [contacts.github_url, contacts.linkedin_url],
    jobTitle: "Full Stack Developer",
  };
  const jsonLd = JSON.stringify(personJsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <ScrollProgress />
      <SiteNav
        fullName={profile.full_name}
        contacts={contacts}
        showExperience={showExperience}
        showCertificates={showCertificates}
      />

      <main id="main-content" className="flex-1">
        {/* ================================================================
            HERO
           ================================================================ */}
        <section
          id="top"
          className="relative flex min-h-dvh flex-col overflow-hidden bg-navy-950 pt-28 pb-8 md:pt-32 md:pb-10"
        >
          <HeroShader />
          <OrbitBackdrop />

          <div className="site-container relative z-10 flex flex-1 flex-col">
            <div className="fade-up hidden justify-end md:flex" style={{ animationDelay: "700ms" }}>
              <div className="float-slow w-full max-w-sm">
                <FeaturedPanel projects={featuredProjects} />
              </div>
            </div>

            <div className="mt-auto flex flex-col justify-between gap-10 pt-10 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
                  <div
                    className="story-ring fade-up h-24 w-24 shrink-0 rounded-full p-[3px] md:h-34 md:w-34"
                    style={{ animationDelay: "100ms" }}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-navy-950 bg-navy-800">
                      {profilePhotoUrl ? (
                        <Image
                          src={profilePhotoUrl}
                          alt={profile.photo_alt ?? profile.full_name}
                          fill
                          sizes="(max-width: 768px) 96px, 136px"
                          priority
                          className="object-cover"
                        />
                      ) : (
                        <span
                          aria-label="Carl Ronquillo monogram"
                          className="flex h-full w-full items-center justify-center font-display text-2xl font-light tracking-tight text-cream-50 md:text-4xl"
                        >
                          CR
                        </span>
                      )}
                    </div>
                  </div>

                  <h1 className="font-display text-[clamp(2.75rem,6.4vw+0.75rem,6rem)] leading-[0.96] font-light tracking-[-0.04em] text-cream-50">
                    <Words text="Carl Ronquillo" baseDelay={250} />
                  </h1>
                </div>

                <p
                  className="fade-up mt-7 max-w-xl text-lg leading-snug text-cream-50 sm:text-2xl"
                  style={{ animationDelay: "750ms" }}
                >
                  {profile.headline}
                </p>
                <p
                  className="fade-up mt-4 max-w-xl text-sm leading-relaxed text-cream-100/80 sm:text-base"
                  style={{ animationDelay: "880ms" }}
                >
                  {profile.bio}
                </p>
              </div>

              <div
                className="fade-up flex flex-wrap items-center gap-4 lg:shrink-0 lg:pb-1"
                style={{ animationDelay: "1000ms" }}
              >
                <Magnetic>
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-cream-50 px-7 py-3 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-colors hover:bg-cream-100"
                  >
                    <span>Download resume</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </Magnetic>
                <a
                  href="#work"
                  className="group inline-flex min-h-11 items-center gap-1.5 px-2 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:text-amber"
                >
                  <span className="link-underline">See the work</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </div>
            </div>

            <div className="mt-8 md:hidden">
              <FeaturedPanel projects={featuredProjects} solidMobile />
            </div>

            {/* Bottom strip */}
            <div className="mt-10">
              <div className="relative h-px w-full bg-cream-50/15" aria-hidden="true">
                <span className="rule-grow absolute top-0 left-0 h-0.5 bg-cream-50/85" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pt-4 font-mono text-xs text-cream-100">
                <p>{profile.location}</p>
                <p>BS Computer Science, PLP</p>
                <a
                  href="#work"
                  className="hidden items-center gap-3 text-haze transition-colors hover:text-cream-50 sm:inline-flex"
                  aria-label="Scroll to work"
                >
                  <span>Scroll</span>
                  <span className="relative block h-8 w-px overflow-hidden bg-cream-50/20">
                    <span className="scroll-cue-line absolute inset-0 bg-cream-50" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="fluted-edge-navy" aria-hidden="true" />

        {/* ================================================================
            WORK
           ================================================================ */}
        <section id="work" className="section-band bg-cream-50 text-navy-950">
          <div className="site-container">
            <Reveal>
              <SectionHeader
                index={workNum}
                label="Selected work"
                title="Projects I have built"
                theme="cream"
              />
            </Reveal>

            {projects.length === 0 ? (
              <Reveal>
                <div className="rounded-3xl border border-navy-950/15 bg-cream-100 p-8 text-center">
                  <p className="font-mono text-xs tracking-wider text-navy-700 uppercase">
                    No projects published yet
                  </p>
                  <p className="mt-2 text-sm text-navy-800">
                    Add and publish projects from the admin dashboard.
                  </p>
                </div>
              </Reveal>
            ) : (
              <>
                <Reveal delay={80}>
                  <div className="mb-10">
                    <p className="mb-4 font-mono text-xs tracking-[0.14em] text-navy-700 uppercase">
                      Tap a story for a quick look
                    </p>
                    <Stories items={stories} />
                  </div>
                </Reveal>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {projects.map((project, idx) => (
                    <Reveal
                      key={project.id}
                      delay={(idx % 2) * 120}
                      variant="scale"
                      className={idx === 0 ? "md:col-span-2" : ""}
                    >
                      <ProjectCard
                        project={project}
                        index={idx}
                        wide={idx === 0}
                      />
                    </Reveal>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* ================================================================
            ABOUT + STACK
           ================================================================ */}
        <section
          id="about"
          className="section-band overflow-hidden bg-navy-900 text-cream-50"
        >
          <div className="site-container">
            <Reveal>
              <SectionHeader
                index={aboutNum}
                label="About"
                title="Who is behind the work"
                theme="navy"
              />
            </Reveal>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <Reveal className="lg:col-span-8" variant="blur">
                <p className="font-display text-[clamp(1.5rem,3.2vw+0.5rem,2.75rem)] leading-[1.18] font-light tracking-[-0.025em] text-cream-50">
                  {profile.bio}
                </p>
              </Reveal>

              <Reveal className="lg:col-span-4" delay={140}>
                <dl className="grid grid-cols-3 gap-4 border-t border-cream-50/15 pt-6 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                      Projects
                    </dt>
                    <dd className="mt-1 font-display text-4xl font-light tracking-tight text-cream-50 md:text-5xl">
                      <CountUp to={projects.length} />
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                      Certificates
                    </dt>
                    <dd className="mt-1 font-display text-4xl font-light tracking-tight text-cream-50 md:text-5xl">
                      <CountUp to={certificates.length} />
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                      Technologies
                    </dt>
                    <dd className="mt-1 font-display text-4xl font-light tracking-tight text-cream-50 md:text-5xl">
                      <CountUp to={allSkills.length} />
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>

          {allSkills.length > 0 && (
            <div className="mt-16 space-y-4">
              <Marquee items={rowOne} variant="text" duration={55} />
              {rowTwo.length > 0 && (
                <Marquee items={rowTwo} variant="pill" reverse duration={60} />
              )}
            </div>
          )}

          {skillCategories.length > 0 && (
            <div className="site-container mt-16">
              <Reveal>
                <p className="mb-6 font-mono text-xs tracking-[0.14em] text-haze uppercase">
                  Toolbox by category
                </p>
              </Reveal>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {skillCategories.map((category, idx) => (
                  <Reveal key={category.id} delay={(idx % 3) * 100} variant="scale">
                    <div className="h-full rounded-3xl border border-cream-50/12 bg-navy-800 p-6 transition-colors duration-300 hover:border-cream-50/30">
                      <div className="flex items-center justify-between border-b border-cream-50/10 pb-3">
                        <h3 className="font-display text-base font-normal text-cream-50">
                          {category.name}
                        </h3>
                        <span className="font-mono text-xs text-haze">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {category.skills.map((skill) => (
                          <li
                            key={skill.id}
                            className="rounded-full border border-cream-50/15 bg-navy-900 px-3 py-1 font-mono text-xs text-cream-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-cream-50/40 hover:text-cream-50"
                          >
                            {skill.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================
            EXPERIENCE + CERTIFICATES
           ================================================================ */}
        {showBackground && (
          <section
            id="background"
            className="section-band bg-cream-50 text-navy-950"
          >
            <div className="site-container">
              <Reveal>
                <SectionHeader
                  index={backgroundNum}
                  label={
                    showExperience && showCertificates
                      ? "Experience and credentials"
                      : showExperience
                        ? "Experience"
                        : "Certificates"
                  }
                  title={
                    showExperience && showCertificates
                      ? "Where I have worked and learned"
                      : showExperience
                        ? "Where I have worked"
                        : "What I have learned"
                  }
                  theme="cream"
                />
              </Reveal>

              {showExperience && (
                <ol
                  id="experience"
                  className="relative space-y-8 border-l border-navy-950/20 pl-7"
                >
                  {experiences.map((exp, idx) => (
                    <li key={exp.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute top-2 -left-[34px] h-3 w-3 rounded-full border-2 border-navy-950 ${
                          exp.is_placeholder ? "bg-cream-50" : "bg-navy-950"
                        }`}
                      />
                      <Reveal delay={idx * 80} variant="left">
                        <article
                          className={`rounded-3xl border p-6 transition-colors duration-300 hover:border-navy-950/30 ${
                            exp.is_placeholder
                              ? "border-dashed border-navy-950/25 bg-cream-100/70"
                              : "border-navy-950/12 bg-cream-100"
                          }`}
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                            <div>
                              <span className="font-mono text-xs tracking-[0.14em] text-navy-700 uppercase">
                                {formatIndexCode("EXP", idx)}
                                {exp.is_placeholder ? " / PLACEHOLDER" : ""}
                              </span>
                              <h3 className="mt-1 font-display text-lg font-normal text-navy-950 sm:text-xl">
                                {exp.role}
                              </h3>
                              <p className="mt-0.5 text-sm font-medium text-navy-800">
                                {exp.company}
                                {exp.location ? ` · ${exp.location}` : ""}
                              </p>
                            </div>
                            <p className="font-mono text-xs text-navy-700">
                              {formatDuration(exp)}
                            </p>
                          </div>
                          {exp.bullets.length > 0 && (
                            <ul className="mt-4 space-y-2 border-t border-navy-950/10 pt-4 text-sm leading-relaxed text-navy-800">
                              {exp.bullets.map((bullet, bIdx) => (
                                <li key={bIdx} className="flex gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </article>
                      </Reveal>
                    </li>
                  ))}
                </ol>
              )}

              {showCertificates && (
                <div id="certificates" className={showExperience ? "mt-20" : ""}>
                  {showExperience && (
                    <Reveal>
                      <p className="mb-2 font-mono text-xs tracking-[0.14em] text-navy-700 uppercase">
                        Certificates
                      </p>
                    </Reveal>
                  )}
                  <ul className="border-t border-navy-950/15">
                    {certificates.map((cert, idx) => (
                      <li key={cert.id} className="border-b border-navy-950/15">
                        <Reveal delay={(idx % 4) * 60}>
                          <article className="group grid grid-cols-1 gap-3 py-6 transition-all duration-300 hover:bg-cream-100 md:grid-cols-12 md:items-start md:gap-6 md:px-0 md:hover:px-4">
                            <div className="md:col-span-5">
                              <span className="font-mono text-xs tracking-[0.14em] text-navy-700 uppercase">
                                {formatIndexCode("CRT", idx)}
                                {cert.issued_on ? ` · ${cert.issued_on}` : ""}
                              </span>
                              <h3 className="mt-1 font-display text-lg font-normal text-navy-950">
                                {cert.title}
                              </h3>
                              <p className="mt-0.5 text-sm text-navy-800">
                                {cert.issuer}
                              </p>
                            </div>
                            <div className="md:col-span-5">
                              {cert.details && (
                                <p className="text-sm leading-relaxed text-navy-800">
                                  {cert.details}
                                </p>
                              )}
                              {cert.skills.length > 0 && (
                                <ul
                                  aria-label="Relevant skills"
                                  className="mt-3 flex flex-wrap gap-1.5"
                                >
                                  {cert.skills.map((skill) => (
                                    <li
                                      key={skill}
                                      className="rounded-full border border-navy-950/15 bg-cream-50 px-2.5 py-1 font-mono text-[11px] text-navy-900"
                                    >
                                      {skill}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            <div className="md:col-span-2 md:text-right">
                              {cert.credential_url && (
                                <a
                                  href={cert.credential_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase"
                                >
                                  <span className="link-underline">
                                    View certificate
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  >
                                    ↗
                                  </span>
                                </a>
                              )}
                            </div>
                          </article>
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="fluted-edge-cream" aria-hidden="true" />

        {/* ================================================================
            CONTACT
           ================================================================ */}
        <section
          id="contact"
          className="section-band relative overflow-hidden bg-navy-950 text-cream-50"
        >
          <div
            aria-hidden="true"
            className="hero-fluted-fallback pointer-events-none absolute inset-0 opacity-55"
          />
          <div className="site-container relative">
            <Reveal>
              <SectionHeader
                index={contactNum}
                label="Contact"
                title="Let's work together"
                theme="navy"
              />
            </Reveal>

            <Reveal variant="blur" delay={80}>
              <p className="max-w-xl text-base leading-relaxed text-cream-100 sm:text-lg">
                Open to internships, collaborations, and full stack projects.
                The fastest way to reach me is email.
              </p>
            </Reveal>

            <Reveal delay={160}>
              <a
                href={`mailto:${contacts.email}`}
                className="group mt-8 inline-flex min-h-11 flex-wrap items-center gap-x-4 font-display text-[clamp(1.2rem,4.8vw,3.5rem)] leading-tight font-light tracking-[-0.03em] break-all text-cream-50 transition-colors hover:text-amber"
              >
                <span className="link-underline">{contacts.email}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  ↗
                </span>
              </a>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a
                    href={contacts.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-cream-50/25 bg-navy-900 px-6 py-2.5 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:bg-cream-50 hover:text-navy-950"
                  >
                    <GitHubMark className="h-4 w-4" />
                    <span>GitHub</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </Magnetic>
                <Magnetic>
                  <a
                    href={contacts.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-cream-50/25 bg-navy-900 px-6 py-2.5 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:bg-cream-50 hover:text-navy-950"
                  >
                    <LinkedInMark className="h-4 w-4" />
                    <span>LinkedIn</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </Magnetic>
                <Magnetic>
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cream-50 px-6 py-2.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-colors hover:bg-cream-100"
                  >
                    <span>Resume</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </Magnetic>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="bg-navy-950 text-haze">
        <div className="site-container flex flex-col items-start justify-between gap-3 border-t border-cream-50/10 py-6 font-mono text-xs sm:flex-row sm:items-center">
          <p>
            {profile.full_name} · {profile.location}
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#top"
              className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-cream-50"
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </a>
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center transition-colors hover:text-cream-50"
            >
              Admin
            </Link>
          </div>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
    </>
  );
}

function ProjectCard({
  project,
  index,
  wide,
}: {
  project: ProjectT;
  index: number;
  wide: boolean;
}) {
  const code = formatIndexCode("PRJ", index);
  const coverUrl = getPublicStorageUrl("media", project.cover_path);
  const duration = formatDuration(project);
  const topTech = project.tech_stack.slice(0, wide ? 7 : 5);

  return (
    <TiltCard className="h-full">
      <article
        className={`group relative flex h-full rounded-3xl border border-navy-950/12 bg-cream-100 p-5 transition-colors duration-300 hover:border-navy-950/35 sm:p-6 ${
          wide ? "flex-col gap-6 lg:flex-row lg:gap-10" : "flex-col"
        }`}
      >
        <div className={wide ? "lg:w-[58%]" : ""}>
          <div className="mb-4 flex items-center justify-between font-mono text-xs text-navy-700">
            <span className="tracking-[0.14em] uppercase">{code}</span>
            <span>{duration}</span>
          </div>
          <ProjectMedia
            src={coverUrl}
            alt={project.cover_alt ?? project.title}
            code={code}
            sizes={wide ? "(max-width: 1024px) 100vw, 640px" : "(max-width: 768px) 100vw, 50vw"}
            theme="cream"
          />
        </div>

        <div
          className={`flex flex-1 flex-col justify-between ${wide ? "lg:py-1" : "mt-5"}`}
        >
          <div>
            <h3
              className={`font-display font-normal tracking-[-0.025em] text-navy-950 ${
                wide ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
              }`}
            >
              <Link
                href={`/projects/${project.slug}`}
                className="after:absolute after:inset-0 after:rounded-3xl after:content-['']"
              >
                {project.title}
              </Link>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-navy-800 sm:text-base">
              {project.summary}
            </p>
          </div>

          <div className="mt-5 border-t border-navy-950/10 pt-4">
            <p className="font-mono text-xs text-navy-700">
              Role: {project.role}
            </p>
            {topTech.length > 0 && (
              <ul aria-label="Technologies used" className="mt-3 flex flex-wrap gap-1.5">
                {topTech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-navy-950/15 bg-cream-50 px-2.5 py-1 font-mono text-[11px] text-navy-900"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase">
              <span>View case study</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              >
                ↗
              </span>
            </p>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

function FeaturedPanel({
  projects,
  solidMobile = false,
}: {
  projects: ProjectT[];
  solidMobile?: boolean;
}) {
  const surfaceClass = solidMobile
    ? "bg-navy-900 border-cream-50/15"
    : "bg-navy-900/50 border-cream-50/15 backdrop-blur-md";

  return (
    <aside
      aria-label="Featured projects"
      className={`w-full max-w-sm rounded-3xl border p-4 sm:p-5 ${surfaceClass}`}
    >
      <div
        className="mx-auto mb-3 h-1 w-8 rounded-full bg-cream-50/25"
        aria-hidden="true"
      />
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-cream-100/80 uppercase">
        <span>Featured work</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
          <span>{projects.length > 0 ? "Live" : "Pending"}</span>
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-cream-50/10 bg-navy-950/40 p-4">
          <p className="font-display text-sm font-medium text-cream-50">
            Projects coming soon
          </p>
          <p className="mt-1 text-xs leading-relaxed text-haze">
            Published projects will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {projects.map((project, idx) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              className="group block rounded-2xl border border-cream-50/12 bg-cream-50/8 p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cream-50/30 hover:bg-cream-50/14"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider text-haze uppercase">
                <span>{formatIndexCode("PRJ", idx)}</span>
                <span>{formatDuration(project)}</span>
              </div>
              <p className="mt-1.5 line-clamp-1 font-display text-sm font-medium text-cream-50">
                {project.title}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-cream-100/80">
                <span className="truncate">{project.role}</span>
                <span className="shrink-0 font-mono text-[11px] text-amber transition-transform duration-300 group-hover:translate-x-0.5">
                  Inspect ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </aside>
  );
}
