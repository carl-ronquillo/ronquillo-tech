import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoVideoPlayer } from "@/components/demo-video-player";
import { Logo } from "@/components/logo";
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
    <main id="main-content" className="flex-1 text-fg">
      <div className="site-container pt-24 pb-16">
        <div className="flex flex-wrap items-center gap-4 border-b border-fg/15 pb-6">
          <Link id="nav-logo" href="/" aria-label="Carl Ronquillo, home" className="grid h-[52px] w-[52px] place-items-center rounded-full border border-fg/15 bg-glass transition-colors hover:border-lime/50"><Logo size={38} /></Link>
          <Link
            href="/#work"
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-wider text-mute uppercase transition-colors hover:text-fg"
          >
            <span aria-hidden="true">←</span>
            <span>Back to portfolio</span>
          </Link>
          <span className="ml-auto font-mono text-xs tracking-[0.16em] text-lime uppercase">
            {code}
          </span>
        </div>

        <header className="mt-8 max-w-3xl">
          <h1 className="font-display text-2xl leading-tight font-light tracking-[-0.02em] text-fg sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-mute sm:text-lg">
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
          />
        </div>

        {/* Metadata & Content Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Details, Highlights, Video, Gallery */}
          <div className="space-y-10 lg:col-span-8">
            <section aria-labelledby="project-overview-heading">
              <h2
                id="project-overview-heading"
                className="font-mono text-xs tracking-[0.16em] text-mute uppercase"
              >
                Overview
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-fg-soft">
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
                  className="font-mono text-xs tracking-[0.16em] text-mute uppercase"
                >
                  Key Highlights
                </h2>
                <ul className="mt-4 space-y-3 rounded-3xl border border-fg/12 bg-glass p-6">
                  {project.highlights.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm leading-relaxed text-fg-soft sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime"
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
                className="mb-4 font-mono text-xs tracking-[0.16em] text-mute uppercase"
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
                  className="mb-4 font-mono text-xs tracking-[0.16em] text-mute uppercase"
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
                        className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-fg/15 bg-glass"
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
            <div className="rounded-3xl border border-fg/15 bg-glass p-6">
              <h2 className="font-mono text-xs tracking-[0.16em] text-mute uppercase">
                Project Specs
              </h2>

              <dl className="mt-5 space-y-4 border-t border-fg/10 pt-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Role
                  </dt>
                  <dd className="mt-1 text-fg">{project.role}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Duration
                  </dt>
                  <dd className="mt-1 text-fg">{duration}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Team
                  </dt>
                  <dd className="mt-1 text-fg">{team.label}</dd>
                  {team.members.length > 0 && (
                    <dd className="mt-1 text-xs text-mute">
                      {team.members.join(", ")}
                    </dd>
                  )}
                </div>

                <div>
                  <dt className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Repository
                  </dt>
                  <dd className="mt-1">
                    {project.repo_is_private ? (
                      <span className="inline-block rounded-full border border-fg/15 bg-glass-strong px-3 py-1 font-mono text-xs text-fg-dim">
                        Private repository
                      </span>
                    ) : project.repo_url ? (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-fg underline decoration-fg/30 underline-offset-4 hover:text-lime"
                      >
                        <span>Source code</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="text-xs text-mute">
                        Repository link not added
                      </span>
                    )}
                  </dd>
                </div>

                {project.live_url && (
                  <div>
                    <dt className="font-mono text-[11px] tracking-wider text-mute uppercase">
                      Live Demo
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-fg underline decoration-fg/30 underline-offset-4 hover:text-lime"
                      >
                        <span>Visit live site</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {project.tech_stack.length > 0 && (
                <div className="mt-6 border-t border-fg/10 pt-5">
                  <h3 className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Tech Stack
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.tech_stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-fg/15 bg-glass-strong px-3 py-1 font-mono text-xs text-fg-soft"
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
            className="mt-14 grid grid-cols-1 gap-4 border-t border-fg/15 pt-8 sm:grid-cols-2"
          >
            <div>
              {prev && (
                <Link
                  href={`/projects/${prev.slug}`}
                  className="flex min-h-16 flex-col justify-center rounded-3xl border border-fg/12 bg-glass p-5 transition-colors hover:border-fg/35"
                >
                  <span className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    ← Previous project
                  </span>
                  <span className="mt-1 font-display text-sm font-normal text-fg sm:text-base">
                    {prev.title}
                  </span>
                </Link>
              )}
            </div>
            <div>
              {next && (
                <Link
                  href={`/projects/${next.slug}`}
                  className="flex min-h-16 flex-col justify-center rounded-3xl border border-fg/12 bg-glass p-5 text-left transition-colors hover:border-fg/35 sm:text-right"
                >
                  <span className="font-mono text-[11px] tracking-wider text-mute uppercase">
                    Next project →
                  </span>
                  <span className="mt-1 font-display text-sm font-normal text-fg sm:text-base">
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
