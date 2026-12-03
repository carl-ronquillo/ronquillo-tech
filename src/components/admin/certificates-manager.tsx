"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteCertificateAction,
  reorderItemsAction,
  saveCertificateAction,
  updateSectionVisibilityAction,
  type ActionResult,
} from "@/app/admin/actions";
import type { Certificate, SiteSettings } from "@/lib/types";
import {
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBanner,
} from "./admin-ui";

export function CertificatesManager({
  certificates,
  settings,
}: {
  certificates: Certificate[];
  settings: SiteSettings;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);
  const [showSection, setShowSection] = useState(settings.show_certificates);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedOn, setIssuedOn] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [details, setDetails] = useState("");
  const [skills, setSkills] = useState("");
  const [isVisible, setIsVisible] = useState(true);

  const loadForEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssuedOn(cert.issued_on ?? "");
    setCredentialUrl(cert.credential_url ?? "");
    setDetails(cert.details);
    setSkills(cert.skills.join(", "));
    setIsVisible(cert.is_visible);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setIssuer("");
    setIssuedOn("");
    setCredentialUrl("");
    setDetails("");
    setSkills("");
    setIsVisible(true);
  };

  const handleToggleSection = (next: boolean) => {
    setShowSection(next);
    startTransition(async () => {
      const res = await updateSectionVisibilityAction({
        show_experience: settings.show_experience,
        show_certificates: next,
      });
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    startTransition(async () => {
      const fd = new FormData();
      if (editingId) fd.set("id", editingId);
      fd.set("title", title);
      fd.set("issuer", issuer);
      fd.set("issued_on", issuedOn);
      fd.set("credential_url", credentialUrl);
      fd.set("details", details);
      fd.set("skills", skills);
      fd.set("is_visible", String(isVisible));

      const res = await saveCertificateAction(fd);
      setStatus(res);
      if (res.ok) {
        resetForm();
        router.refresh();
      }
    });
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= certificates.length) return;
    const ids = certificates.map((c) => c.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved!);
    startTransition(async () => {
      const res = await reorderItemsAction("certificates", ids);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-50/12 pb-4">
        <div>
          <h2 className="font-display text-xl font-light text-cream-50">
            Certificates
          </h2>
          <p className="mt-1 text-sm text-haze">
            Manage certificates, credential links, and section visibility.
          </p>
        </div>

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-cream-50/20 bg-navy-950 px-4 py-2 font-mono text-xs text-cream-100">
          <input
            type="checkbox"
            checked={showSection}
            onChange={(e) => handleToggleSection(e.target.checked)}
            className="h-4 w-4 accent-amber"
          />
          <span>Show Certificates section on site</span>
        </label>
      </div>

      <StatusBanner status={status} />

      <div className="space-y-3">
        {certificates.map((cert, idx) => (
          <div
            key={cert.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-cream-50/12 bg-navy-950/60 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-display text-base text-cream-50">
                {cert.title}
              </p>
              <p className="text-xs text-haze">
                {cert.issuer} · {cert.is_visible ? "Visible" : "Hidden"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPending || idx === 0}
                onClick={() => handleMove(idx, -1)}
                className={secondaryButtonClass}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={isPending || idx === certificates.length - 1}
                onClick={() => handleMove(idx, 1)}
                className={secondaryButtonClass}
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => loadForEdit(cert)}
                className={secondaryButtonClass}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  if (!confirm(`Delete "${cert.title}"?`)) return;
                  startTransition(async () => {
                    const res = await deleteCertificateAction(cert.id);
                    setStatus(res);
                    if (res.ok) router.refresh();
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

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-cream-50/15 bg-navy-950/60 p-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-xs tracking-wider text-amber uppercase">
            {editingId ? "Edit Certificate" : "Add Certificate"}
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
            <label htmlFor="cert-title" className={labelClass}>
              Title
            </label>
            <input
              id="cert-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cert-issuer" className={labelClass}>
              Issuer
            </label>
            <input
              id="cert-issuer"
              type="text"
              required
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cert-issued" className={labelClass}>
              Issued On (optional)
            </label>
            <input
              id="cert-issued"
              type="text"
              value={issuedOn}
              onChange={(e) => setIssuedOn(e.target.value)}
              placeholder="2025"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cert-url" className={labelClass}>
              Credential URL (optional)
            </label>
            <input
              id="cert-url"
              type="url"
              value={credentialUrl}
              onChange={(e) => setCredentialUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cert-details" className={labelClass}>
            Short Details
          </label>
          <textarea
            id="cert-details"
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cert-skills" className={labelClass}>
            Relevant Skills (comma-separated)
          </label>
          <input
            id="cert-skills"
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="React, Redux, Bootstrap"
            className={inputClass}
          />
        </div>

        <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
            className="h-4 w-4 accent-amber"
          />
          <span>Visible on public site</span>
        </label>

        <div className="flex justify-end">
          <button type="submit" disabled={isPending} className={primaryButtonClass}>
            {isPending ? "Saving..." : editingId ? "Update certificate" : "Add certificate"}
          </button>
        </div>
      </form>
    </div>
  );
}
