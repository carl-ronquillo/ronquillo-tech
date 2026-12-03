"use client";

import { useState } from "react";

interface DemoVideoPlayerProps {
  title: string;
  videoUrl: string | null;
  uploadedVideoSrc: string | null;
  posterSrc: string | null;
}

function getEmbedUrl(rawUrl: string): { kind: "iframe"; src: string } | { kind: "link"; src: string } {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();

    // YouTube -> youtube-nocookie.com
    if (host.includes("youtube.com") || host === "youtu.be") {
      let videoId = "";
      if (host === "youtu.be") {
        videoId = parsed.pathname.slice(1);
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/embed/")[1] ?? "";
      } else {
        videoId = parsed.searchParams.get("v") ?? "";
      }
      if (videoId) {
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`,
        };
      }
    }

    // Vimeo
    if (host.includes("vimeo.com")) {
      const match = /\/(\d+)/.exec(parsed.pathname);
      if (match?.[1]) {
        return {
          kind: "iframe",
          src: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }

    // Loom
    if (host.includes("loom.com")) {
      const match = /\/(?:share|embed)\/([a-zA-Z0-9]+)/.exec(parsed.pathname);
      if (match?.[1]) {
        return {
          kind: "iframe",
          src: `https://www.loom.com/embed/${match[1]}`,
        };
      }
    }

    // Google Drive
    if (host.includes("drive.google.com")) {
      const match = /\/file\/d\/([^/]+)/.exec(parsed.pathname);
      if (match?.[1]) {
        return {
          kind: "iframe",
          src: `https://drive.google.com/file/d/${match[1]}/preview`,
        };
      }
    }

    return { kind: "link", src: rawUrl };
  } catch {
    return { kind: "link", src: rawUrl };
  }
}

export function DemoVideoPlayer({
  title,
  videoUrl,
  uploadedVideoSrc,
  posterSrc,
}: DemoVideoPlayerProps) {
  const [activated, setActivated] = useState(false);

  if (!videoUrl && !uploadedVideoSrc) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-3xl border border-cream-50/15 bg-navy-900 p-6 text-center">
        <span className="font-mono text-xs tracking-[0.16em] text-haze uppercase">
          Demo Video
        </span>
        <p className="mt-2 text-sm text-cream-300">
          Video demonstration has not been uploaded yet.
        </p>
      </div>
    );
  }

  const embed = videoUrl ? getEmbedUrl(videoUrl) : null;

  if (activated) {
    if (uploadedVideoSrc) {
      return (
        <div className="aspect-video w-full overflow-hidden rounded-3xl border border-cream-50/15 bg-navy-950">
          <video
            src={uploadedVideoSrc}
            poster={posterSrc ?? undefined}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          >
            Your browser does not support embedded videos.
          </video>
        </div>
      );
    }

    if (embed?.kind === "iframe") {
      return (
        <div className="aspect-video w-full overflow-hidden rounded-3xl border border-cream-50/15 bg-navy-950">
          <iframe
            src={embed.src}
            title={`${title} demo video`}
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      );
    }
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-cream-50/15 bg-navy-900">
      {posterSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={posterSrc}
          alt={`${title} video poster`}
          className="h-full w-full object-cover opacity-50"
        />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-navy-950/60 p-6 text-center">
        <span className="font-mono text-xs tracking-[0.16em] text-haze uppercase">
          Project Walkthrough
        </span>
        {embed?.kind === "link" && !uploadedVideoSrc ? (
          <a
            href={embed.src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5"
          >
            <span>Open demo video</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setActivated(true)}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-cream-50 px-6 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-transform hover:-translate-y-0.5"
          >
            <span
              aria-hidden="true"
              className="inline-block h-0 w-0 border-y-[5px] border-l-[9px] border-y-transparent border-l-navy-950"
            />
            <span>Play demo video</span>
          </button>
        )}
      </div>
    </div>
  );
}
