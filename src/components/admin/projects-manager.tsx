"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteProjectAction,
  reorderItemsAction,
  saveProjectAction,
  toggleProjectFlagAction,
  type ActionResult,
} from "@/app/admin/actions";
import { getPublicStorageUrl } from "@/lib/supabase/config";
import type { Project, TeamType } from "@/lib/types";
import {
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBanner,
} from "./admin-ui";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProjectsManager({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [role, setRole] = useState("Full Stack Developer");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isOngoing, setIsOngoing] = useState(false);
  const [durationLabel, setDurationLabel] = useState("");
  const [teamType, setTeamType] = useState<TeamType>("solo");
  const [teamSize, setTeamSize] = useState(1);
  const [teamMembersText, setTeamMembersText] = useState("");
  const [techTags, setTechTags] = useState<string[]>([]);
  const [techInput, setTechInput] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [repoIsPrivate, setRepoIsPrivate] = useState(false);
  const [liveUrl, setLiveUrl] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [demoVideoUrl, setDemoVideoUrl] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Media state
  const [existingCoverPath, setExistingCoverPath] = useState<string | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [keptGalleryPaths, setKeptGalleryPaths] = useState<string[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const [existingVideoPath, setExistingVideoPath] = useState<string | null>(null);
  const [removeVideoFile, setRemoveVideoFile] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const loadForEdit = (p: Project) => {
    setEditingId(p.id);
    setSlugTouched(true);
    setTitle(p.title);
    setSlug(p.slug);
    setSummary(p.summary);
    setDetails(p.details);
    setHighlightsText(p.highlights.join("\n"));
    setRole(p.role);
    setStartDate(p.start_date ?? "");
    setEndDate(p.end_date ?? "");
    setIsOngoing(p.is_ongoing);
    setDurationLabel(p.duration_label ?? "");
    setTeamType(p.team_type);
    setTeamSize(p.team_size);
    setTeamMembersText(p.team_members.join(", "));
    setTechTags(p.tech_stack);
    setTechInput("");
    setRepoUrl(p.repo_url ?? "");
    setRepoIsPrivate(p.repo_is_private);
    setLiveUrl(p.live_url ?? "");
    setCoverAlt(p.cover_alt ?? "");
    setDemoVideoUrl(p.demo_video_url ?? "");
    setIsVisible(p.is_visible);
    setIsFeatured(p.is_featured);
    setExistingCoverPath(p.cover_path);
    setRemoveCover(false);
    setCoverFile(null);
    setKeptGalleryPaths(p.gallery_paths);
    setGalleryFiles([]);
    setExistingVideoPath(p.demo_video_path);
    setRemoveVideoFile(false);
    setVideoFile(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setSlugTouched(false);
    setTitle("");
    setSlug("");
    setSummary("");
    setDetails("");
    setHighlightsText("");
    setRole("Full Stack Developer");
    setStartDate("");
    setEndDate("");
    setIsOngoing(false);
    setDurationLabel("");
    setTeamType("solo");
    setTeamSize(1);
    setTeamMembersText("");
    setTechTags([]);
    setTechInput("");
    setRepoUrl("");
    setRepoIsPrivate(false);
    setLiveUrl("");
    setCoverAlt("");
    setDemoVideoUrl("");
    setIsVisible(true);
    setIsFeatured(false);
    setExistingCoverPath(null);
    setRemoveCover(false);
    setCoverFile(null);
    setKeptGalleryPaths([]);
    setGalleryFiles([]);
    setExistingVideoPath(null);
    setRemoveVideoFile(false);
    setVideoFile(null);
  };

  const addTechTag = () => {
    const clean = techInput.trim();
    if (!clean) return;
    if (!techTags.includes(clean)) {
      setTechTags((prev) => [...prev, clean]);
    }
    setTechInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    startTransition(async () => {
      const fd = new FormData();
      if (editingId) fd.set("id", editingId);
      fd.set("title", title);
      fd.set("slug", slug);
      fd.set("summary", summary);
      fd.set("details", details);
      fd.set(
        "highlights",
        JSON.stringify(
          highlightsText
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.set("role", role);
      fd.set("start_date", startDate);
      fd.set("end_date", endDate);
      fd.set("is_ongoing", String(isOngoing));
      fd.set("duration_label", durationLabel);
      fd.set("team_type", teamType);
      fd.set("team_size", String(teamType === "solo" ? 1 : Math.max(2, teamSize)));
      fd.set(
        "team_members",
        JSON.stringify(
          teamMembersText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.set("tech_stack", JSON.stringify(techTags));
      fd.set("repo_url", repoUrl);
      fd.set("repo_is_private", String(repoIsPrivate));
      fd.set("live_url", liveUrl);
      fd.set("cover_alt", coverAlt);
      fd.set("demo_video_url", demoVideoUrl);
      fd.set("is_visible", String(isVisible));
      fd.set("is_featured", String(isFeatured));

      fd.set("remove_cover", String(removeCover));
      if (coverFile) fd.set("cover_file", coverFile);

      fd.set("kept_gallery_paths", JSON.stringify(keptGalleryPaths));
      for (const gf of galleryFiles) {
        fd.append("gallery_files", gf);
      }

      fd.set("remove_video_file", String(removeVideoFile));
      if (videoFile) fd.set("demo_video_file", videoFile);

      const res = await saveProjectAction(fd);
      setStatus(res);
      if (res.ok) {
        resetForm();
        router.refresh();
      }
    });
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const ids = projects.map((p) => p.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved!);
    startTransition(async () => {
      const res = await reorderItemsAction("projects", ids);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  const coverPreviewUrl = getPublicStorageUrl("media", existingCoverPath);

  return (
    <div className="space-y-6">
      <div className="border-b border-cream-50/12 pb-4">
        <h2 className="font-display text-xl font-light text-cream-50">
          Projects
        </h2>
        <p className="mt-1 text-sm text-haze">
          Manage portfolio projects, ordering, visibility, media, and demo videos.
        </p>
      </div>

      <StatusBanner status={status} />

      {/* Existing Projects List */}
      <div className="space-y-3">
        {projects.map((p, idx) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-cream-50/12 bg-navy-950/60 p-4 lg:flex-row lg:items-center"
          >
            <div className="min-w-0">
              <p className="truncate font-display text-base text-cream-50">
                {p.title}
              </p>
              <p className="mt-0.5 font-mono text-xs text-haze">
                /{p.slug} · {p.is_visible ? "Visible" : "Hidden"}
                {p.is_featured ? " · Featured" : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPending || idx === 0}
                onClick={() => handleMove(idx, -1)}
                aria-label={`Move ${p.title} up`}
                className={secondaryButtonClass}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={isPending || idx === projects.length - 1}
                onClick={() => handleMove(idx, 1)}
                aria-label={`Move ${p.title} down`}
                className={secondaryButtonClass}
              >
                ↓
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  startTransition(async () => {
                    const res = await toggleProjectFlagAction(
                      p.id,
                      "is_visible",
                      !p.is_visible
                    );
                    setStatus(res);
                    if (res.ok) router.refresh();
                  });
                }}
                className={secondaryButtonClass}
              >
                {p.is_visible ? "Hide" : "Show"}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  startTransition(async () => {
                    const res = await toggleProjectFlagAction(
                      p.id,
                      "is_featured",
                      !p.is_featured
                    );
                    setStatus(res);
                    if (res.ok) router.refresh();
                  });
                }}
                className={secondaryButtonClass}
              >
                {p.is_featured ? "Unfeature" : "Feature"}
              </button>
              <button
                type="button"
                onClick={() => loadForEdit(p)}
                className={secondaryButtonClass}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  if (!confirm(`Delete "${p.title}" permanently?`)) return;
                  startTransition(async () => {
                    const res = await deleteProjectAction(p.id);
                    setStatus(res);
                    if (res.ok) {
                      if (editingId === p.id) resetForm();
                      router.refresh();
                    }
                  });
                }}
                className={dangerButtonClass}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Project Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-cream-50/15 bg-navy-950/60 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-xs tracking-wider text-amber uppercase">
            {editingId ? "Edit Project" : "Add New Project"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className={secondaryButtonClass}
            >
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prj-title" className={labelClass}>
              Title
            </label>
            <input
              id="prj-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setTitle(nextTitle);
                if (!slugTouched) {
                  setSlug(slugify(nextTitle));
                }
              }}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="prj-slug" className={labelClass}>
              Slug
            </label>
            <input
              id="prj-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="prj-summary" className={labelClass}>
            One-line Summary
          </label>
          <textarea
            id="prj-summary"
            rows={2}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="prj-details" className={labelClass}>
            Full Details (plain text, blank line between paragraphs)
          </label>
          <textarea
            id="prj-details"
            rows={5}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="prj-highlights" className={labelClass}>
            Highlights (one per line)
          </label>
          <textarea
            id="prj-highlights"
            rows={4}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="prj-role" className={labelClass}>
              Role
            </label>
            <input
              id="prj-role"
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prj-start" className={labelClass}>
              Start Date
            </label>
            <input
              id="prj-start"
              type="text"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="2026-02"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prj-end" className={labelClass}>
              End Date
            </label>
            <input
              id="prj-end"
              type="text"
              disabled={isOngoing}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="2026-05"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prj-duration-override" className={labelClass}>
              Duration Override
            </label>
            <input
              id="prj-duration-override"
              type="text"
              value={durationLabel}
              onChange={(e) => setDurationLabel(e.target.value)}
              placeholder="Feb 2026 – May 2026"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prj-team-type" className={labelClass}>
              Team Type
            </label>
            <select
              id="prj-team-type"
              value={teamType}
              onChange={(e) => {
                const next = e.target.value as TeamType;
                setTeamType(next);
                if (next === "team" && teamSize < 2) setTeamSize(2);
              }}
              className={inputClass}
            >
              <option value="solo">Solo project</option>
              <option value="team">Team project</option>
            </select>
          </div>
          <div>
            <label htmlFor="prj-team-size" className={labelClass}>
              Team Size
            </label>
            <input
              id="prj-team-size"
              type="number"
              min={teamType === "team" ? 2 : 1}
              max={50}
              disabled={teamType === "solo"}
              value={teamType === "solo" ? 1 : teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value) || 2)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prj-team-members" className={labelClass}>
              Team Members (comma-separated)
            </label>
            <input
              id="prj-team-members"
              type="text"
              value={teamMembersText}
              onChange={(e) => setTeamMembersText(e.target.value)}
              placeholder="Optional names"
              className={inputClass}
            />
          </div>
        </div>

        {/* Tech Stack Tags */}
        <div>
          <label htmlFor="prj-tech-input" className={labelClass}>
            Tech Stack Tags
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {techTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-cream-50/20 bg-navy-800 px-3 py-1 font-mono text-xs text-cream-100"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() =>
                    setTechTags((prev) => prev.filter((t) => t !== tag))
                  }
                  aria-label={`Remove ${tag}`}
                  className="text-red-300 hover:text-red-100"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              id="prj-tech-input"
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTechTag();
                }
              }}
              placeholder="Type a technology and press Add"
              className={`${inputClass} mt-0 flex-1`}
            />
            <button
              type="button"
              onClick={addTechTag}
              className={secondaryButtonClass}
            >
              Add tag
            </button>
          </div>
        </div>

        {/* Links */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prj-repo" className={labelClass}>
              Repository URL
            </label>
            <input
              id="prj-repo"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prj-live" className={labelClass}>
              Live URL (optional)
            </label>
            <input
              id="prj-live"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Cover Image */}
        <div className="rounded-2xl border border-cream-50/12 bg-navy-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={labelClass}>Cover Image (JPEG/PNG/WebP, max 5 MB)</span>
            {coverPreviewUrl && !removeCover && (
              <button
                type="button"
                onClick={() => setRemoveCover(true)}
                className={dangerButtonClass}
              >
                Remove cover
              </button>
            )}
          </div>
          {coverPreviewUrl && !removeCover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPreviewUrl}
              alt={coverAlt || title}
              className="max-h-40 rounded-xl border border-cream-50/15 object-cover"
            />
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload cover image"
              onChange={(e) => {
                setCoverFile(e.target.files?.[0] ?? null);
                setRemoveCover(false);
              }}
              className="block min-h-11 w-full text-xs text-haze file:mr-3 file:min-h-10 file:rounded-full file:border file:border-cream-50/20 file:bg-navy-800 file:px-4 file:font-mono file:text-xs file:text-cream-50"
            />
            <input
              type="text"
              value={coverAlt}
              onChange={(e) => setCoverAlt(e.target.value)}
              placeholder="Cover image alt text"
              aria-label="Cover image alt text"
              className={`${inputClass} mt-0`}
            />
          </div>
        </div>

        {/* Gallery */}
        <div className="rounded-2xl border border-cream-50/12 bg-navy-900 p-4 space-y-3">
          <span className={labelClass}>Gallery Images (JPEG/PNG/WebP, max 5 MB each)</span>
          {keptGalleryPaths.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {keptGalleryPaths.map((path) => {
                const url = getPublicStorageUrl("media", path);
                return (
                  <div key={path} className="space-y-1.5">
                    {url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt="Gallery item"
                        className="aspect-[16/10] w-full rounded-lg object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setKeptGalleryPaths((prev) =>
                          prev.filter((p) => p !== path)
                        )
                      }
                      className="w-full rounded-full border border-red-400/30 py-1 font-mono text-[11px] text-red-200"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            aria-label="Add gallery images"
            onChange={(e) =>
              setGalleryFiles(Array.from(e.target.files ?? []))
            }
            className="block min-h-11 w-full text-xs text-haze file:mr-3 file:min-h-10 file:rounded-full file:border file:border-cream-50/20 file:bg-navy-800 file:px-4 file:font-mono file:text-xs file:text-cream-50"
          />
        </div>

        {/* Demo Video */}
        <div className="rounded-2xl border border-cream-50/12 bg-navy-900 p-4 space-y-3">
          <span className={labelClass}>Demo Video</span>
          <p className="text-xs text-haze">
            External URLs (YouTube, Vimeo, Loom, Google Drive) are recommended
            for fast playback. Uploaded MP4/WebM files are limited to 50 MB.
          </p>
          <input
            type="url"
            value={demoVideoUrl}
            onChange={(e) => setDemoVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            aria-label="Demo video external URL"
            className={`${inputClass} mt-0`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept="video/mp4,video/webm"
              aria-label="Upload demo video file"
              onChange={(e) => {
                setVideoFile(e.target.files?.[0] ?? null);
                setRemoveVideoFile(false);
              }}
              className="block min-h-11 flex-1 text-xs text-haze file:mr-3 file:min-h-10 file:rounded-full file:border file:border-cream-50/20 file:bg-navy-800 file:px-4 file:font-mono file:text-xs file:text-cream-50"
            />
            {existingVideoPath && !removeVideoFile && (
              <button
                type="button"
                onClick={() => setRemoveVideoFile(true)}
                className={dangerButtonClass}
              >
                Remove uploaded video
              </button>
            )}
          </div>
        </div>

        {/* Flags */}
        <div className="flex flex-wrap gap-5">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={isOngoing}
              onChange={(e) => setIsOngoing(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Ongoing</span>
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={repoIsPrivate}
              onChange={(e) => setRepoIsPrivate(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Private repository</span>
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Visible on public site</span>
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Featured in hero</span>
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isPending} className={primaryButtonClass}>
            {isPending
              ? "Saving..."
              : editingId
              ? "Update project"
              : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}
