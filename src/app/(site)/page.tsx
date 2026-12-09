import Image from "next/image";
import Link from "next/link";
import { CollapsibleProjects } from "@/components/collapsible-projects";
import { GithubActivity } from "@/components/github-activity";
import { GitHubMark, LinkedInMark } from "@/components/icons";
import { Logo } from "@/components/logo";
import { CountUp, Magnetic, Reveal } from "@/components/motion";
import { ProjectMedia } from "@/components/project-media";
import { SectionHeader } from "@/components/section-header";
import { Showcase } from "@/components/showcase";
import { SiteYear } from "@/components/site-year";
import { Stories, type StoryItem } from "@/components/stories";
import { Timeline } from "@/components/timeline";
import { getPublicPortfolioData } from "@/lib/data";
import { getGithubContributions } from "@/lib/github";
import { formatDuration, formatIndexCode } from "@/lib/format";
import { getPublicStorageUrl } from "@/lib/supabase/config";

type PortfolioData = Awaited<ReturnType<typeof getPublicPortfolioData>>;
type ProjectT = PortfolioData["projects"][number];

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
  const currentExperience = showExperience
    ? (experiences.find((e) => !e.is_placeholder && e.is_current) ??
      experiences.find((e) => !e.is_placeholder) ??
      null)
    : null;

  const aboutPillars = [
    {
      index: "01",
      title: "Full-Stack Architecture",
      description:
        "Designing maintainable web applications across responsive frontends, backend services, relational databases, and real-time workflows.",
    },
    {
      index: "02",
      title: "Applied AI & Machine Learning",
      description:
        "Bringing predictive models, graph learning, and LLM APIs directly into usable product features instead of leaving them in isolated notebooks.",
    },
    {
      index: "03",
      title: "Team-First Delivery",
      description:
        "Collaborating closely from scoping to release, balancing clean architecture, practical constraints, and clear user experience.",
    },
  ];

  const githubCalendar = await getGithubContributions(contacts.github_url);

  const profilePhotoUrl = getPublicStorageUrl("media", profile.photo_path);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app";
  const technologyCount = skillCategories.reduce(
    (sum, c) => sum + c.skills.length,
    0
  );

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

  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  const workNum = num();
  const aboutNum = num();
  const stackNum = skillCategories.length > 0 ? num() : "";
  const experienceNum = showExperience ? num() : "";
  const certificatesNum = showCertificates ? num() : "";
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
      <main id="main-content" className="flex-1">
        {/* ================================================================
            HERO
           ================================================================ */}
        <section
          id="top"
          className="relative flex min-h-dvh flex-col justify-between gap-12 pt-28 pb-10 md:pt-36"
        >
          <div className="site-container relative z-10 my-auto space-y-10 md:space-y-12">
            {/* Editorial Identity Header */}
            <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12 lg:gap-16">
              <div className="min-w-0">
                <div
                  style={{ "--d": "0ms" } as React.CSSProperties}
                  className="hero-in inline-flex items-center gap-2.5 rounded-full border border-lime/25 bg-[#0c1409]/75 px-4 py-1.5 backdrop-blur-md"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_rgba(198,255,61,0.9)]"
                  />
                  <span className="font-mono text-[11px] tracking-[0.2em] text-fg/85 uppercase">
                    Open to opportunities
                  </span>
                </div>

                <h1 className="mt-6 font-display text-[clamp(3.25rem,7.6vw,6.75rem)] leading-[0.95] font-normal tracking-[-0.01em] text-[#fff6ed]">
                  <span className="block overflow-hidden pb-[0.2em] -mb-[0.2em]">
                    <span
                      style={{ "--d": "90ms" } as React.CSSProperties}
                      className="hero-line"
                    >
                      Carl
                    </span>
                  </span>
                  <span className="block overflow-hidden pb-[0.2em] -mb-[0.2em]">
                    <span
                      style={{ "--d": "170ms" } as React.CSSProperties}
                      className="em hero-line"
                    >
                      Ronquillo
                    </span>
                  </span>
                </h1>

                <p
                  style={{ "--d": "290ms" } as React.CSSProperties}
                  className="hero-in mt-7 font-mono text-xs tracking-[0.26em] text-lime uppercase sm:text-[13px]"
                >
                  {profile.headline}
                </p>

                <p
                  style={{ "--d": "370ms" } as React.CSSProperties}
                  className="hero-in mt-4 max-w-lg text-[15px] leading-relaxed font-light text-fg-soft sm:text-[17px]"
                >
                  {profile.bio}
                </p>
              </div>

              <div
                style={{ "--d": "220ms" } as React.CSSProperties}
                className="hero-in relative justify-self-center p-3 sm:p-3.5 md:justify-self-end"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-lime/[0.08] blur-3xl"
                />

                {/* Four lime viewfinder corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-[1.5px] border-l-[1.5px] border-lime/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t-[1.5px] border-r-[1.5px] border-lime/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-[1.5px] border-l-[1.5px] border-lime/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-[1.5px] border-r-[1.5px] border-lime/80"
                />

                <div className="relative aspect-[4/5] w-60 overflow-hidden rounded-[20px] border border-lime/25 bg-[#0a1208] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9),0_0_40px_-18px_rgba(198,255,61,0.22)] sm:w-64 md:w-[250px] lg:w-[300px] xl:w-[330px]">
                  {profilePhotoUrl ? (
                    <>
                      <Image
                        src={profilePhotoUrl}
                        alt={profile.photo_alt ?? profile.full_name}
                        fill
                        sizes="(max-width: 640px) 240px, (max-width: 1024px) 260px, 330px"
                        priority
                        className="object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050805]/55 via-transparent to-[#0c1a08]/15"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-lime/20"
                      />
                    </>
                  ) : (
                    <div
                      role="img"
                      aria-label={profile.photo_alt ?? profile.full_name}
                      className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(122,184,36,0.22),rgba(15,27,9,0.94)_76%)]"
                    >
                      <svg
                        viewBox="0 0 320 400"
                        fill="none"
                        aria-hidden="true"
                        focusable="false"
                        className="h-full w-full"
                      >
                        <defs>
                          <linearGradient
                            id="hero-avatar-fill"
                            x1="160"
                            y1="150"
                            x2="160"
                            y2="400"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop offset="0%" stopColor="rgba(164, 224, 52, 0.28)" />
                            <stop offset="100%" stopColor="rgba(96, 150, 24, 0.16)" />
                          </linearGradient>
                        </defs>
                        <circle
                          cx="160"
                          cy="208"
                          r="46"
                          fill="url(#hero-avatar-fill)"
                          stroke="rgba(198, 255, 61, 0.58)"
                          strokeWidth="1.75"
                        />
                        <path
                          d="M44 402 A116 116 0 0 1 276 402 Z"
                          fill="url(#hero-avatar-fill)"
                          stroke="rgba(198, 255, 61, 0.58)"
                          strokeWidth="1.75"
                        />
                      </svg>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-lime/20"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Location + School Strip */}
            <div>
              <div className="relative h-px w-full bg-fg/15" aria-hidden="true">
                <span className="rule-grow absolute top-0 left-0 h-0.5 bg-lime" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pt-4 font-mono text-xs text-fg-soft">
                <p>{profile.location}</p>
                <p>BS Computer Science, PLP</p>
              </div>
            </div>

            {/* Social Strip + Live 365-Day GitHub Contribution Graph */}
            <GithubActivity calendar={githubCalendar} contacts={contacts} />
          </div>
        </section>

        {/* ================================================================
            WORK
           ================================================================ */}
        <section id="work" className="section-pad">
          <div className="site-container">
            <Reveal>
              <SectionHeader index={workNum} label="Work">
                Selected <span className="em">work</span>
              </SectionHeader>
            </Reveal>

            {projects.length === 0 ? (
              <Reveal>
                <div className="glass p-8 text-center">
                  <p className="eyebrow">No projects published yet</p>
                  <p className="mt-3 text-sm text-mute">
                    Add and publish projects from the admin dashboard.
                  </p>
                </div>
              </Reveal>
            ) : (
              <>
                <Reveal delay={60}>
                  <div className="mb-10">
                    <p className="eyebrow mb-4">Tap a story for a quick look</p>
                    <Stories items={stories} />
                  </div>
                </Reveal>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {projects.slice(0, 3).map((project, idx) => (
                    <Reveal
                      key={project.id}
                      delay={(idx % 2) * 90}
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

                {projects.length > 3 && (
                  <CollapsibleProjects count={projects.length - 3}>
                    {projects.slice(3).map((project, idx) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={idx + 3}
                        wide={false}
                      />
                    ))}
                  </CollapsibleProjects>
                )}
              </>
            )}
          </div>
        </section>

        {/* ================================================================
            ABOUT
           ================================================================ */}
        <section id="about" className="section-pad">
          <div className="site-container">
            <Reveal>
              <SectionHeader index={aboutNum} label="About">
                Behind the <span className="em">code</span>
              </SectionHeader>
            </Reveal>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
              <div className="space-y-5 lg:col-span-7">
                <Reveal>
                  <p className="text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.28] font-light tracking-[-0.015em] text-[#fff6ed]">
                    I approach every project as an end-to-end system, connecting
                    clean interfaces, dependable APIs, and applied AI into tools
                    people actually rely on.
                  </p>
                </Reveal>

                <div className="grid grid-cols-1 gap-4 pt-2">
                  {aboutPillars.map((pillar, idx) => (
                    <Reveal key={pillar.index} delay={(idx + 1) * 70}>
                      <div className="glass glass-hover flex items-start gap-4 p-5 sm:gap-5 sm:p-6">
                        <span className="mt-0.5 shrink-0 font-mono text-xs tracking-widest text-lime">
                          {pillar.index}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-medium text-fg sm:text-lg">
                            {pillar.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-fg-dim">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              <Reveal delay={120} className="lg:col-span-5">
                <div className="glass p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-fg/10 pb-4">
                    <p className="eyebrow">Snapshot</p>
                    <span className="font-mono text-[11px] tracking-widest text-mute uppercase">
                      Profile
                    </span>
                  </div>

                  <dl className="mt-2 divide-y divide-fg/10 text-sm">
                    <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <dt className="shrink-0 font-mono text-xs tracking-wider text-mute uppercase">
                        Education
                      </dt>
                      <dd className="text-fg sm:text-right">
                        <span className="block">BS Computer Science</span>
                        <span className="mt-0.5 block text-xs text-mute">
                          Pamantasan ng Lungsod ng Pasig
                        </span>
                      </dd>
                    </div>

                    {currentExperience && (
                      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <dt className="shrink-0 font-mono text-xs tracking-wider text-mute uppercase">
                          Current role
                        </dt>
                        <dd className="text-fg sm:text-right">
                          <span className="block">{currentExperience.role}</span>
                          <span className="mt-0.5 block text-xs text-mute">
                            {currentExperience.company}
                          </span>
                        </dd>
                      </div>
                    )}

                    <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <dt className="shrink-0 font-mono text-xs tracking-wider text-mute uppercase">
                        Focus
                      </dt>
                      <dd className="text-fg sm:text-right">
                        Full-Stack Web &amp; Applied AI
                      </dd>
                    </div>

                    <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <dt className="shrink-0 font-mono text-xs tracking-wider text-mute uppercase">
                        Based in
                      </dt>
                      <dd className="text-fg sm:text-right">{profile.location}</dd>
                    </div>

                    <div className="flex flex-col gap-1 pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <dt className="shrink-0 font-mono text-xs tracking-wider text-mute uppercase">
                        Email
                      </dt>
                      <dd className="sm:text-right">
                        <a
                          href={`mailto:${contacts.email}`}
                          className="break-all text-fg transition-colors hover:text-lime"
                        >
                          {contacts.email}
                        </a>
                      </dd>
                    </div>
                  </dl>

                  <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-fg/10 pt-6 sm:gap-4">
                    <div className="min-w-0">
                      <dt className="truncate font-mono text-[10px] tracking-wide text-mute uppercase sm:text-[11px] sm:tracking-wider">
                        Projects
                      </dt>
                      <dd className="mt-1 text-3xl font-light tracking-tight text-lime sm:text-4xl">
                        <CountUp to={projects.length} />
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="truncate font-mono text-[10px] tracking-wide text-mute uppercase sm:text-[11px] sm:tracking-wider">
                        Certificates
                      </dt>
                      <dd className="mt-1 text-3xl font-light tracking-tight text-lime sm:text-4xl">
                        <CountUp to={certificates.length} />
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="truncate font-mono text-[10px] tracking-wide text-mute uppercase sm:text-[11px] sm:tracking-wider">
                        Stack
                      </dt>
                      <dd className="mt-1 text-3xl font-light tracking-tight text-lime sm:text-4xl">
                        <CountUp to={technologyCount} />
                      </dd>
                    </div>
                  </dl>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            STACK
           ================================================================ */}
        {skillCategories.length > 0 && (
          <section id="stack" className="section-pad">
            <div className="site-container">
              <Reveal>
                <SectionHeader index={stackNum} label="Technical skills">
                  The <span className="em">toolbox</span>
                </SectionHeader>
              </Reveal>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {skillCategories.map((category, idx) => (
                  <Reveal key={category.id} delay={(idx % 3) * 80}>
                    <div className="glass glass-hover h-full p-6">
                      <div className="flex items-center justify-between border-b border-fg/10 pb-3">
                        <h3 className="text-base font-medium text-fg">
                          {category.name}
                        </h3>
                        <span className="font-mono text-xs text-mute">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {category.skills.map((skill) => (
                          <li key={skill.id} className="chip">
                            {skill.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            EXPERIENCE
           ================================================================ */}
        {showExperience && (
          <section id="experience" className="section-pad">
            <div className="site-container">
              <Reveal>
                <SectionHeader index={experienceNum} label="Experience">
                  Where I have <span className="em">worked</span>
                </SectionHeader>
              </Reveal>

              <Timeline>
                {experiences.map((exp, idx) => (
                  <li key={exp.id} className="tl-item relative">
                    <article
                      className={`glass p-6 ${
                        exp.is_placeholder ? "!border-dashed !border-fg/25" : ""
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                        <div>
                          <span className="eyebrow">
                            {formatIndexCode("EXP", idx)}
                            {exp.is_placeholder ? " / Placeholder" : ""}
                          </span>
                          <h3 className="mt-3 text-xl font-medium text-fg sm:text-2xl">
                            {exp.role}
                          </h3>
                          <p className="mt-1 text-sm text-fg-soft">
                            {exp.company}
                            {exp.location ? ` · ${exp.location}` : ""}
                          </p>
                        </div>
                        <p className="font-mono text-xs text-mute">
                          {formatDuration(exp)}
                        </p>
                      </div>
                      {exp.bullets.length > 0 && (
                        <ul className="mt-4 space-y-2 border-t border-fg/10 pt-4 text-sm leading-relaxed text-fg-dim">
                          {exp.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </li>
                ))}
              </Timeline>
            </div>
          </section>
        )}

        {/* ================================================================
            CERTIFICATES
           ================================================================ */}
        {showCertificates && (
          <section id="certificates" className="section-pad">
            <div className="site-container">
              <Reveal>
                <SectionHeader index={certificatesNum} label="Certificates">
                  What I have <span className="em">learned</span>
                </SectionHeader>
              </Reveal>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {certificates.map((cert, idx) => (
                  <Reveal key={cert.id} delay={(idx % 3) * 80}>
                    <article className="glass glass-hover flex h-full flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-xs text-mute">
                          <span className="tracking-[0.14em] uppercase">
                            {formatIndexCode("CRT", idx)}
                          </span>
                          {cert.issued_on && <span>{cert.issued_on}</span>}
                        </div>
                        <h3 className="mt-4 text-lg leading-snug font-medium text-fg">
                          {cert.title}
                        </h3>
                        <p className="mt-1 text-sm text-lime">{cert.issuer}</p>
                        {cert.details && (
                          <p className="mt-3 text-sm leading-relaxed text-fg-dim">
                            {cert.details}
                          </p>
                        )}
                      </div>

                      <div className="mt-5">
                        {cert.skills.length > 0 && (
                          <ul
                            aria-label="Relevant skills"
                            className="flex flex-wrap gap-1.5"
                          >
                            {cert.skills.map((skill) => (
                              <li key={skill} className="chip">
                                {skill}
                              </li>
                            ))}
                          </ul>
                        )}
                        {cert.credential_url && (
                          <a
                            href={cert.credential_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group mt-4 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-fg uppercase transition-colors hover:text-lime"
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
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            LIME STATEMENT BLOCK
           ================================================================ */}
        <section className="px-3 py-10 sm:px-6 sm:py-16">
          <Reveal>
            <div className="relative mx-auto max-w-[78rem] overflow-hidden rounded-[2rem] bg-lime p-8 text-black sm:rounded-[2.5rem] sm:p-14 lg:p-20">
              <div className="relative flex flex-col justify-between gap-10 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-xs tracking-[0.14em] uppercase opacity-70">
                    Next step
                  </p>
                  <h2 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6.5vw,5.5rem)] leading-[0.98] font-normal">
                    Let&apos;s build something <span className="em">together</span>.
                  </h2>
                  <p className="mt-6 max-w-lg text-base leading-relaxed opacity-80">
                    Have a project, an internship, or an idea? Send me an email.
                  </p>
                </div>

                <a
                  href={`mailto:${contacts.email}`}
                  aria-label={`Email ${profile.full_name}`}
                  className="group grid h-20 w-20 shrink-0 place-items-center rounded-full bg-black text-lime transition-transform duration-500 hover:scale-110 hover:-rotate-12 sm:h-24 sm:w-24"
                >
                  <span
                    aria-hidden="true"
                    className="text-3xl transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ================================================================
            CONTACT
           ================================================================ */}
        <section id="contact" className="section-pad">
          <div className="site-container">
            <Reveal>
              <SectionHeader index={contactNum} label="Contact">
                Get in <span className="em">touch</span>
              </SectionHeader>
            </Reveal>

            <Reveal delay={80}>
              <div className="glass p-6 sm:p-10 lg:p-14">
                <p className="max-w-xl text-lg leading-relaxed text-fg-soft">
                  Open to internships, collaborations, and full stack projects.
                  The fastest way to reach me is email.
                </p>

                <a
                  href={`mailto:${contacts.email}`}
                  className="group mt-8 inline-flex min-h-11 flex-wrap items-center gap-x-4 text-[clamp(1.25rem,4.6vw,3.75rem)] leading-tight font-light tracking-[-0.03em] break-all text-fg transition-colors hover:text-lime"
                >
                  <span className="link-underline">{contacts.email}</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  >
                    ↗
                  </span>
                </a>

                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <a
                      href={contacts.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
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
                      className="btn-ghost"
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
                      className="btn-lime"
                    >
                      <span>Resume</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </Magnetic>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================================================================
            FINAL SHOWCASE (LAPTOP MOCKUP)
           ================================================================ */}
        <Showcase headline={profile.headline} />
      </main>

      {/* ==================================================================
          FOOTER
         ================================================================== */}
      <footer className="relative overflow-hidden border-t border-fg/10 bg-black/45 backdrop-blur-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-24 text-fg opacity-[0.045] sm:-right-4"
        >
          <Logo size={480} monochrome />
        </div>

        <div className="site-container relative grid gap-10 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              aria-label={`${profile.full_name}, home`}
              className="inline-grid h-16 w-16 place-items-center rounded-md border border-fg/15 bg-glass transition-colors hover:border-lime/50"
            >
              <Logo size={44} />
            </a>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mute">
              {profile.headline}
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 md:col-span-4"
          >
            <ul className="space-y-1">
              <li><a href="#work" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">Work</a></li>
              <li><a href="#about" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">About</a></li>
              {skillCategories.length > 0 && (
                <li><a href="#stack" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">Stack</a></li>
              )}
            </ul>
            <ul className="space-y-1">
              {showExperience && (
                <li><a href="#experience" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">Experience</a></li>
              )}
              {showCertificates && (
                <li><a href="#certificates" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">Certificates</a></li>
              )}
              <li><a href="#contact" className="inline-flex min-h-11 items-center text-sm text-fg-soft transition-colors hover:text-lime">Contact</a></li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <ul className="space-y-1 text-sm">
              <li>
                <a href={`mailto:${contacts.email}`} className="inline-flex min-h-11 items-center break-all text-fg-soft transition-colors hover:text-lime">
                  {contacts.email}
                </a>
              </li>
              <li>
                <a href={contacts.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-fg-soft transition-colors hover:text-lime">
                  <GitHubMark className="h-4 w-4" />
                  <span>GitHub ↗</span>
                </a>
              </li>
              <li>
                <a href={contacts.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-fg-soft transition-colors hover:text-lime">
                  <LinkedInMark className="h-4 w-4" />
                  <span>LinkedIn ↗</span>
                </a>
              </li>
              <li>
                <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-fg-soft transition-colors hover:text-lime">
                  Resume ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-container relative flex flex-col items-start justify-between gap-2 border-t border-fg/10 py-5 font-mono text-xs text-mute sm:flex-row sm:items-center">
          <p>
            © <SiteYear /> Carl Ronquillo
          </p>
          <div className="flex items-center gap-6">
            <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-fg">
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </a>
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
    <article
      className={`glass glass-hover group relative flex h-full p-5 sm:p-6 ${
        wide ? "flex-col gap-6 lg:flex-row lg:gap-10" : "flex-col"
      }`}
    >
      <div className={wide ? "lg:w-[56%]" : ""}>
        <div className="mb-4 flex items-center justify-between font-mono text-xs text-mute">
          <span className="tracking-[0.14em] uppercase">{code}</span>
          <span>{duration}</span>
        </div>
        <ProjectMedia
          src={coverUrl}
          alt={project.cover_alt ?? project.title}
          code={code}
          sizes={
            wide
              ? "(max-width: 1024px) 100vw, 640px"
              : "(max-width: 768px) 100vw, 50vw"
          }
        />
      </div>

      <div
        className={`flex flex-1 flex-col justify-between ${wide ? "lg:py-1" : "mt-5"}`}
      >
        <div>
          <h3
            className={`font-medium tracking-[-0.02em] text-fg ${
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
          <p className="mt-3 text-sm leading-relaxed text-fg-dim sm:text-base">
            {project.summary}
          </p>
        </div>

        <div className="mt-5 border-t border-fg/10 pt-4">
          <p className="font-mono text-xs text-mute">Role: {project.role}</p>
          {topTech.length > 0 && (
            <ul
              aria-label="Technologies used"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {topTech.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-lime uppercase">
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
  );
}
