"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { uploadResumeAction, type ActionResult } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/types";
import {
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBanner,
} from "./admin-ui";

export function ResumeManager({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatus({ ok: false, error: "Select a PDF file first." });
      return;
    }
    setStatus(null);
    startTransition(async () => {
      const fd = new FormData();
      fd.set("resume_file", file);
      const res = await uploadResumeAction(fd);
      setStatus(res);
      if (res.ok) {
        setFile(null);
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-cream-50/12 pb-4">
        <h2 className="font-display text-xl font-light text-cream-50">
          Resume PDF
        </h2>
        <p className="mt-1 text-sm text-haze">
          Replacing the PDF updates <code className="font-mono">/resume.pdf</code>{" "}
          immediately without changing the link.
        </p>
      </div>

      <StatusBanner status={status} />

      <div className="rounded-2xl border border-cream-50/12 bg-navy-950/60 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-haze uppercase">
              Current Resume File
            </p>
            <p className="mt-1 font-mono text-sm text-cream-50">
              {settings.resume_path ?? "No resume uploaded yet"}
            </p>
            {settings.resume_updated_at && (
              <p className="mt-1 text-xs text-haze">
                Last updated:{" "}
                {new Date(settings.resume_updated_at).toLocaleString()}
              </p>
            )}
          </div>

          {settings.resume_path && (
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButtonClass}
            >
              Preview /resume.pdf ↗
            </a>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="resume-pdf-file" className={labelClass}>
          Upload New PDF (max 10 MB)
        </label>
        <input
          id="resume-pdf-file"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-2 block min-h-11 w-full text-xs text-haze file:mr-3 file:min-h-10 file:rounded-full file:border file:border-cream-50/20 file:bg-navy-800 file:px-4 file:font-mono file:text-xs file:text-cream-50"
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? "Uploading..." : "Upload & replace resume"}
        </button>
      </div>
    </form>
  );
}
