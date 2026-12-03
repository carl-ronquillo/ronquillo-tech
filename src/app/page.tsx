import Image from "next/image";
import Link from "next/link";
import { EDUCATION } from "@/content/education";
import { HeroShader } from "@/components/hero-shader";
import { GitHubMark, LinkedInMark, OrbitBackdrop } from "@/components/icons";
import { ProjectMedia } from "@/components/project-media";
import { SectionHeader } from "@/components/section-header";
import { SiteNav } from "@/components/site-nav";
import { getPublicPortfolioData } from "@/lib/data";
import { formatDuration, formatIndexCode } from "@/lib/format";
import { getPublicStorageUrl } from "@/lib/supabase/config";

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

  const featuredProjects = (() => {
    const featured = projects.filter((p) => p.is_featured);
    if (featured.length >= 2) return featured.slice(0, 2);
    const rest = projects.filter((p) => !p.is_featured);
    return [...featured, ...rest].slice(0, 2);
  })();

  const profilePhotoUrl = getPublicStorageUrl("media", profile.photo_path);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app";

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
    jobTitle: "Full-Stack Developer",
  };

  return (
    <>
      <SiteNav
        fullName={profile.full_name}
        contacts={contacts}
        showExperience={settings.show_experience && experiences.length > 0}
        showCertificates={settings.show_certificates && certificates.length > 0}
      />

      <main id="main-content" className="flex-1">
        {/* ================================================================
            HERO (Navy 950 + WebGL Fluted Cloud Shader + Orbit SVG)
           ================================================================ */}
        <section
          id="top"
          className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-navy-950 pt-24 pb-8 md:pt-28 md:pb-10"
        >
          <HeroShader />
          <OrbitBackdrop />

          <div className="site-container relative z-10 flex flex-1 flex-col justify-between gap-8">
            {/* Upper row: Featured Project floating panel at top right on desktop */}
            <div className="hidden justify-end md:flex">
              <FeaturedPanel projects={featuredProjects} />
            </div>

            {/* Lower row: Headline + larger avatar + bio on left, CTAs on right (matching reference) */}
            <div className="mt-auto flex flex-col justify-between gap-8 lg:flex-row lg:items-end hero-enter">
              <div className="max-w-3xl">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
                  <div className="relative h-22 w-22 shrink-0 overflow-hidden rounded-full border-2 border-cream-50/35 bg-navy-800 md:h-30 md:w-30">
                    {profilePhotoUrl ? (
                      <Image
                        src={profilePhotoUrl}
                        alt={profile.photo_alt ?? profile.full_name}
                        fill
                        sizes="(max-width: 768px) 88px, 120px"
                        priority
                        className="object-cover"
                      />
                    ) : (
                      <span
                        aria-label="Carl Ronquillo monogram"
                        className="flex h-full w-full items-center justify-center font-mono text-xl font-medium tracking-wider text-cream-50 md:text-2xl"
                      >
                        CR
                      </span>
                    )}
                  </div>

                  <div>
                    <h1 className="font-display text-[clamp(2.5rem,5.8vw+1rem,5.25rem)] leading-[0.98] font-light tracking-[-0.035em] text-cream-50">
                      Carl Ronquillo
                    </h1>
                    <p className="mt-2.5 max-w-xl text-base leading-snug font-normal text-cream-100 sm:text-xl">
                      {profile.headline}
                    </p>
                  </div>
                </div>

                <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream-100/80 sm:text-base">
                  {profile.bio}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 lg:shrink-0 lg:pb-1 hero-enter-delay">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream-50 px-6 py-2.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5 hover:bg-cream-100"
                >
                  <span>Download resume</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="#projects"
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 font-mono text-xs tracking-wider text-cream-50 uppercase underline decoration-cream-50/35 underline-offset-4 transition-colors hover:text-amber hover:decoration-amber"
                >
                  <span>See the work</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            {/* Mobile: Featured panel becomes a normal solid card below the headline */}
            <div className="md:hidden">
              <FeaturedPanel projects={featuredProjects} solidMobile />
            </div>

            {/* Bottom strip: active hairline rule + 4 plain-text facts */}
            <div>
              <div className="relative h-px w-full bg-cream-50/15" aria-hidden="true">
                <span className="absolute top-0 left-0 h-0.5 w-32 bg-cream-50/85" />
              </div>
              <dl className="grid grid-cols-1 pt-4 text-xs text-haze sm:grid-cols-2 lg:grid-cols-4">
                <div className="border-b border-cream-50/10 py-2 sm:border-r sm:pr-4 lg:border-b-0">
                  <dt className="sr-only">Location</dt>
                  <dd className="font-mono tracking-wide text-cream-100">
                    {profile.location}
                  </dd>
                </div>
                <div className="border-b border-cream-50/10 py-2 sm:pl-4 lg:border-r lg:border-b-0 lg:pr-4">
                  <dt className="sr-only">Education</dt>
                  <dd className="font-mono tracking-wide text-cream-100">
                    BS Computer Science, PLP
                  </dd>
                </div>
                <div className="border-b border-cream-50/10 py-2 sm:border-r sm:border-b-0 sm:pr-4 lg:pl-4">
                  <dt className="sr-only">Focus</dt>
                  <dd className="font-mono tracking-wide text-cream-100">
                    Full stack with ML and LLM work
                  </dd>
                </div>
                <div className="py-2 sm:pl-4">
                  <dt className="sr-only">Resume</dt>
                  <dd className="font-mono tracking-wide text-cream-100">
                    Resume available
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <div className="fluted-edge-navy" aria-hidden="true" />

        {/* ================================================================
            01 / PROJECTS (Cream 50)
           ================================================================ */}
        <section
          id="projects"
          className="section-band bg-cream-50 text-navy-950"
        >
          <div className="site-container">
            <SectionHeader
              index="01"
              label="Projects"
              title="Selected software & AI systems"
              theme="cream"
            />

            {projects.length === 0 ? (
              <div className="rounded-3xl border border-navy-950/15 bg-cream-100 p-8 text-center">
                <p className="font-mono text-xs tracking-wider text-navy-700 uppercase">
                  No projects published yet
                </p>
                <p className="mt-2 text-sm text-navy-800">
                  Add and publish projects from the admin dashboard.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {projects.map((project, idx) => {
                  const code = formatIndexCode("PRJ", idx);
                  const coverUrl = getPublicStorageUrl("media", project.cover_path);
                  const duration = formatDuration(project);
                  const topTech = project.tech_stack.slice(0, 5);

                  return (
                    <article
                      key={project.id}
                      className="group flex flex-col justify-between rounded-3xl border border-navy-950/12 bg-cream-100 p-5 transition-transform duration-200 hover:-translate-y-1 sm:p-6"
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between font-mono text-xs text-navy-700">
                          <span className="tracking-[0.14em] uppercase">
                            {code}
                          </span>
                          <span>{duration}</span>
                        </div>

                        <Link
                          href={`/projects/${project.slug}`}
                          className="block rounded-2xl"
                        >
                          <ProjectMedia
                            src={coverUrl}
                            alt={project.cover_alt ?? project.title}
                            code={code}
                            sizes="(max-width: 768px) 100vw, 50vw"
                            theme="cream"
                          />
                        </Link>

                        <h3 className="mt-5 font-display text-lg font-normal tracking-[-0.02em] text-navy-950 sm:text-xl">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="hover:text-navy-700 hover:underline hover:underline-offset-4"
                          >
                            {project.title}
                          </Link>
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-navy-800">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-navy-950/10 pt-4">
                        <p className="font-mono text-xs text-navy-700">
                          Role: {project.role}
                        </p>

                        {topTech.length > 0 && (
                          <ul
                            aria-label="Technologies used"
                            className="mt-3 flex flex-wrap gap-1.5"
                          >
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

                        <div className="mt-4">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase underline decoration-navy-950/30 underline-offset-4 transition-colors hover:text-navy-700 hover:decoration-navy-700"
                          >
                            <span>View project details</span>
                            <span aria-hidden="true">↗</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
            02 / SKILLS (Navy 900)
           ================================================================ */}
        <section
          id="skills"
          className="section-band bg-navy-900 text-cream-50"
        >
          <div className="site-container">
            <SectionHeader
              index="02"
              label="Skills"
              title="Technical stack & tooling"
              theme="navy"
            />

            {skillCategories.length === 0 ? (
              <p className="text-sm text-haze">
                Technical skills will appear here once configured.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {skillCategories.map((category, idx) => (
                  <div
                    key={category.id}
                    className="rounded-3xl border border-cream-50/12 bg-navy-800 p-6"
                  >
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
                          className="rounded-full border border-cream-50/15 bg-navy-900 px-3 py-1 font-mono text-xs text-cream-100"
                        >
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
            03 / EXPERIENCE (Cream 50, toggleable in admin)
           ================================================================ */}
        {settings.show_experience && experiences.length > 0 && (
          <section
            id="experience"
            className="section-band bg-cream-50 text-navy-950"
          >
            <div className="site-container">
              <SectionHeader
                index="03"
                label="Experience"
                title="Roles & practical work"
                theme="cream"
              />

              <div className="flex flex-col gap-5">
                {experiences.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className={`rounded-3xl border p-6 ${exp.is_placeholder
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
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================
            04 / EDUCATION (Navy 900, fixed in code)
           ================================================================ */}
        <section
          id="education"
          className="section-band bg-navy-900 text-cream-50"
        >
          <div className="site-container">
            <SectionHeader
              index="04"
              label="Education"
              title="Academic background"
              theme="navy"
            />

            <div className="grid grid-cols-1 gap-6">
              {EDUCATION.map((edu) => (
                <article
                  key={edu.institution}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-cream-50/12 bg-navy-800 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="font-mono text-xs tracking-[0.14em] text-haze uppercase">
                      EDU-01
                    </span>
                    <h3 className="mt-1 font-display text-lg font-normal text-cream-50 sm:text-xl">
                      {edu.institution}
                    </h3>
                    <p className="mt-1 text-sm text-cream-100">{edu.degree}</p>
                    <p className="mt-1 font-mono text-xs text-haze">
                      {edu.location}
                    </p>
                  </div>
                  <p className="font-mono text-xs tracking-wider text-cream-100 uppercase">
                    {edu.period}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            05 / CERTIFICATES (Cream 50, toggleable in admin)
           ================================================================ */}
        {settings.show_certificates && certificates.length > 0 && (
          <section
            id="certificates"
            className="section-band bg-cream-50 text-navy-950"
          >
            <div className="site-container">
              <SectionHeader
                index="05"
                label="Certificates"
                title="Verified coursework & credentials"
                theme="cream"
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {certificates.map((cert, idx) => (
                  <article
                    key={cert.id}
                    className="flex flex-col justify-between rounded-3xl border border-navy-950/12 bg-cream-100 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-navy-700">
                        <span className="tracking-[0.14em] uppercase">
                          {formatIndexCode("CRT", idx)}
                        </span>
                        <span>
                          {cert.issuer}
                          {cert.issued_on ? ` · ${cert.issued_on}` : ""}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-base font-normal text-navy-950 sm:text-lg">
                        {cert.title}
                      </h3>

                      {cert.details && (
                        <p className="mt-2 text-sm leading-relaxed text-navy-800">
                          {cert.details}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-navy-950/10 pt-4">
                      {cert.skills.length > 0 && (
                        <ul
                          aria-label="Relevant skills"
                          className="flex flex-wrap gap-1.5"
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

                      {cert.credential_url && (
                        <div className="mt-4">
                          <a
                            href={cert.credential_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase underline decoration-navy-950/30 underline-offset-4 hover:text-navy-700"
                          >
                            <span>View certificate</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="fluted-edge-cream" aria-hidden="true" />

        {/* ================================================================
            06 / CONTACT & FOOTER (Navy 950)
           ================================================================ */}
        <footer
          id="contact"
          className="section-band bg-navy-950 text-cream-50"
        >
          <div className="site-container">
            <SectionHeader
              index="06"
              label="Contact"
              title="Get in touch"
              theme="navy"
            />

            <div className="flex flex-col justify-between gap-8 rounded-3xl border border-cream-50/12 bg-navy-900 p-6 sm:p-8 lg:flex-row lg:items-center">
              <div>
                <p className="max-w-lg text-base leading-relaxed text-cream-100">
                  Open to software engineering internships, full stack web
                  development, and applied ML/LLM projects.
                </p>
                <a
                  href={`mailto:${contacts.email}`}
                  className="mt-4 inline-flex min-h-11 items-center font-display text-lg font-light text-cream-50 underline decoration-cream-50/30 underline-offset-6 transition-colors hover:text-amber hover:decoration-amber sm:text-2xl"
                >
                  {contacts.email}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={contacts.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-cream-50/20 bg-navy-800 px-5 py-2.5 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:border-cream-50/45 hover:bg-navy-700"
                >
                  <GitHubMark className="h-4 w-4" />
                  <span>GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={contacts.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-cream-50/20 bg-navy-800 px-5 py-2.5 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:border-cream-50/45 hover:bg-navy-700"
                >
                  <LinkedInMark className="h-4 w-4" />
                  <span>LinkedIn</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-cream-50/10 pt-6 font-mono text-xs text-haze sm:flex-row sm:items-center">
              <p>{profile.full_name} · {profile.location}</p>
              <div className="flex items-center gap-6">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-cream-50"
                >
                  Resume ↗
                </a>
                <Link
                  href="/admin"
                  className="inline-flex min-h-11 items-center hover:text-cream-50"
                >
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
    </>
  );
}

function FeaturedPanel({
  projects,
  solidMobile = false,
}: {
  projects: Awaited<ReturnType<typeof getPublicPortfolioData>>["projects"];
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
      {/* Top instrument handle bar matching reference card */}
      <div className="mx-auto mb-3 h-1 w-8 rounded-full bg-cream-50/25" aria-hidden="true" />

      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-cream-100/80 uppercase">
        <span>Featured Work</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
          <span>{projects.length > 0 ? `${projects.length} Active` : "Pending"}</span>
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-cream-50/10 bg-navy-950/40 p-4">
          <p className="font-display text-sm font-medium text-cream-50">
            Projects coming soon
          </p>
          <p className="mt-1 text-xs leading-relaxed text-haze">
            Connect Supabase and run the seed script to display featured work.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {projects.map((project, idx) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              className="block rounded-2xl border border-cream-50/12 bg-cream-50/8 p-3.5 transition-colors hover:border-cream-50/30 hover:bg-cream-50/12"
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
                <span className="shrink-0 font-mono text-[11px] text-amber">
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
