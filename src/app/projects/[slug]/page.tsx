import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoVideoPlayer } from "@/components/demo-video-player";
import { ProjectMedia } from "@/components/project-media";
import {
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/lib/data";
import { formatDuration, formatIndexCode, formatTeam } from "@/lib/format";
import { getPublicStorageUrl } from "@/lib/supabase/config";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  if (projects.length === 0) {
    return [{ slug: "_none" }];
  }
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicProjectBySlug(slug);
  if (!result) {
    return { title: "Project not found" };
  }

  const { project } = result;
  const coverUrl = getPublicStorageUrl("media", project.cover_path);

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: coverUrl ? [{ url: coverUrl }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const result = await getPublicProjectBySlug(slug);

  if (!result) {
    notFound();
  }

  const { project, index, prev, next } = result;
  const code = formatIndexCode("PRJ", index);
  const coverUrl = getPublicStorageUrl("media", project.cover_path);
  const videoFileUrl = getPublicStorageUrl("media", project.demo_video_path);
  const duration = formatDuration(project);
  const team = formatTeam(project);
  const paragraphs = project.details
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main id="main-content" className="flex-1 bg-navy-950 text-cream-50">
      <div className="site-container py-10 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-50/15 pb-6">
          <Link
            href="/#projects"
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-wider text-haze uppercase transition-colors hover:text-cream-50"
          >
            <span aria-hidden="true">←</span>
            <span>Back to portfolio</span>
          </Link>
          <span className="font-mono text-xs tracking-[0.16em] text-amber uppercase">
            {code}
          </span>
        </div>

        <header className="mt-8 max-w-3xl">
          <h1 className="font-display text-2xl leading-tight font-light tracking-[-0.02em] text-cream-50 sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-haze sm:text-lg">
            {project.summary}
          </p>
        </header>

        {/* Cover Image */}
        <div className="mt-8">
          <ProjectMedia
            src={coverUrl}
            alt={project.cover_alt ?? project.title}
            code={code}
            sizes="(max-width: 768px) 100vw, 1120px"
            priority
            theme="navy"
          />
        </div>

        {/* Metadata & Content Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Details, Highlights, Video, Gallery */}
          <div className="space-y-10 lg:col-span-8">
            <section aria-labelledby="project-overview-heading">
              <h2
                id="project-overview-heading"
                className="font-mono text-xs tracking-[0.16em] text-haze uppercase"
              >
                Overview
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-cream-100">
                {paragraphs.length > 0 ? (
                  paragraphs.map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <p>{project.summary}</p>
                )}
              </div>
            </section>

            {project.highlights.length > 0 && (
              <section aria-labelledby="project-highlights-heading">
                <h2
                  id="project-highlights-heading"
                  className="font-mono text-xs tracking-[0.16em] text-haze uppercase"
                >
                  Key Highlights
                </h2>
                <ul className="mt-4 space-y-3 rounded-3xl border border-cream-50/12 bg-navy-900 p-6">
                  {project.highlights.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm leading-relaxed text-cream-100 sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="project-video-heading">
              <h2
                id="project-video-heading"
                className="mb-4 font-mono text-xs tracking-[0.16em] text-haze uppercase"
              >
                Demo Video
              </h2>
              <DemoVideoPlayer
                title={project.title}
                videoUrl={project.demo_video_url}
                uploadedVideoSrc={videoFileUrl}
                posterSrc={coverUrl}
              />
            </section>

            {project.gallery_paths.length > 0 && (
              <section aria-labelledby="project-gallery-heading">
                <h2
                  id="project-gallery-heading"
                  className="mb-4 font-mono text-xs tracking-[0.16em] text-haze uppercase"
                >
                  Gallery
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {project.gallery_paths.map((path, gIdx) => {
                    const url = getPublicStorageUrl("media", path);
                    if (!url) return null;
                    return (
                      <div
                        key={path}
                        className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream-50/15 bg-navy-900"
                      >
                        <Image
                          src={url}
                          alt={`${project.title} screenshot ${gIdx + 1}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right: Structured Specs Panel */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-cream-50/15 bg-navy-900 p-6">
              <h2 className="font-mono text-xs tracking-[0.16em] text-haze uppercase">
                Project Specs
              </h2>

              <dl className="mt-5 space-y-4 border-t border-cream-50/10 pt-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Role
                  </dt>
                  <dd className="mt-1 text-cream-50">{project.role}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Duration
                  </dt>
                  <dd className="mt-1 text-cream-50">{duration}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Team
                  </dt>
                  <dd className="mt-1 text-cream-50">{team.label}</dd>
                  {team.members.length > 0 && (
                    <dd className="mt-1 text-xs text-haze">
                      {team.members.join(", ")}
                    </dd>
                  )}
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Repository
                  </dt>
                  <dd className="mt-1">
                    {project.repo_is_private ? (
                      <span className="inline-block rounded-full border border-cream-50/15 bg-navy-800 px-3 py-1 font-mono text-xs text-cream-300">
                        Private repository
                      </span>
                    ) : project.repo_url ? (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-cream-50 underline decoration-cream-50/30 underline-offset-4 hover:text-amber"
                      >
                        <span>Source code</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="text-xs text-haze">
                        Repository link not added
                      </span>
                    )}
                  </dd>
                </div>

                {project.live_url && (
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-haze uppercase">
                      Live Demo
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-cream-50 underline decoration-cream-50/30 underline-offset-4 hover:text-amber"
                      >
                        <span>Visit live site</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {project.tech_stack.length > 0 && (
                <div className="mt-6 border-t border-cream-50/10 pt-5">
                  <h3 className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Tech Stack
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.tech_stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-cream-50/15 bg-navy-800 px-3 py-1 font-mono text-xs text-cream-100"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Next / Previous Project Links */}
        {(prev || next) && (
          <nav
            aria-label="Project pagination"
            className="mt-14 grid grid-cols-1 gap-4 border-t border-cream-50/15 pt-8 sm:grid-cols-2"
          >
            <div>
              {prev && (
                <Link
                  href={`/projects/${prev.slug}`}
                  className="flex min-h-16 flex-col justify-center rounded-3xl border border-cream-50/12 bg-navy-900 p-5 transition-colors hover:border-cream-50/35"
                >
                  <span className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    ← Previous project
                  </span>
                  <span className="mt-1 font-display text-sm font-normal text-cream-50 sm:text-base">
                    {prev.title}
                  </span>
                </Link>
              )}
            </div>
            <div>
              {next && (
                <Link
                  href={`/projects/${next.slug}`}
                  className="flex min-h-16 flex-col justify-center rounded-3xl border border-cream-50/12 bg-navy-900 p-5 text-left transition-colors hover:border-cream-50/35 sm:text-right"
                >
                  <span className="font-mono text-[11px] tracking-wider text-haze uppercase">
                    Next project →
                  </span>
                  <span className="mt-1 font-display text-sm font-normal text-cream-50 sm:text-base">
                    {next.title}
                  </span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </main>
  );
}
