"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteExperienceAction,
  reorderItemsAction,
  saveExperienceAction,
  updateSectionVisibilityAction,
  type ActionResult,
} from "@/app/admin/actions";
import type { Experience, SiteSettings } from "@/lib/types";
import {
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBanner,
} from "./admin-ui";

export function ExperienceManager({
  experiences,
  settings,
}: {
  experiences: Experience[];
  settings: SiteSettings;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);
  const [showSection, setShowSection] = useState(settings.show_experience);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [bullets, setBullets] = useState("");
  const [isPlaceholder, setIsPlaceholder] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const loadForEdit = (item: Experience) => {
    setEditingId(item.id);
    setRole(item.role);
    setCompany(item.company);
    setLocation(item.location ?? "");
    setStartDate(item.start_date ?? "");
    setEndDate(item.end_date ?? "");
    setIsCurrent(item.is_current);
    setBullets(item.bullets.join("\n"));
    setIsPlaceholder(item.is_placeholder);
    setIsVisible(item.is_visible);
  };

  const resetForm = () => {
    setEditingId(null);
    setRole("");
    setCompany("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setIsCurrent(false);
    setBullets("");
    setIsPlaceholder(false);
    setIsVisible(true);
  };

  const handleToggleSection = (next: boolean) => {
    setShowSection(next);
    startTransition(async () => {
      const res = await updateSectionVisibilityAction({
        show_experience: next,
        show_certificates: settings.show_certificates,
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
      fd.set("role", role);
      fd.set("company", company);
      fd.set("location", location);
      fd.set("start_date", startDate);
      fd.set("end_date", endDate);
      fd.set("is_current", String(isCurrent));
      fd.set("bullets", bullets);
      fd.set("is_placeholder", String(isPlaceholder));
      fd.set("is_visible", String(isVisible));

      const res = await saveExperienceAction(fd);
      setStatus(res);
      if (res.ok) {
        resetForm();
        router.refresh();
      }
    });
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= experiences.length) return;
    const ids = experiences.map((e) => e.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved!);
    startTransition(async () => {
      const res = await reorderItemsAction("experiences", ids);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-50/12 pb-4">
        <div>
          <h2 className="font-display text-xl font-light text-cream-50">
            Experience
          </h2>
          <p className="mt-1 text-sm text-haze">
            Manage work entries and control whether the Experience section is shown.
          </p>
        </div>

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-cream-50/20 bg-navy-950 px-4 py-2 font-mono text-xs text-cream-100">
          <input
            type="checkbox"
            checked={showSection}
            onChange={(e) => handleToggleSection(e.target.checked)}
            className="h-4 w-4 accent-amber"
          />
          <span>Show Experience section on site</span>
        </label>
      </div>

      <StatusBanner status={status} />

      <div className="space-y-3">
        {experiences.map((exp, idx) => (
          <div
            key={exp.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-cream-50/12 bg-navy-950/60 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-display text-base text-cream-50">
                {exp.role}{" "}
                {exp.is_placeholder && (
                  <span className="font-mono text-xs text-amber">
                    (Placeholder)
                  </span>
                )}
              </p>
              <p className="text-xs text-haze">
                {exp.company} · {exp.is_visible ? "Visible" : "Hidden"}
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
                disabled={isPending || idx === experiences.length - 1}
                onClick={() => handleMove(idx, 1)}
                className={secondaryButtonClass}
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => loadForEdit(exp)}
                className={secondaryButtonClass}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  if (!confirm(`Delete "${exp.role}"?`)) return;
                  startTransition(async () => {
                    const res = await deleteExperienceAction(exp.id);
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
            {editingId ? "Edit Experience" : "Add Experience"}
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
            <label htmlFor="exp-role" className={labelClass}>
              Role
            </label>
            <input
              id="exp-role"
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="exp-company" className={labelClass}>
              Company
            </label>
            <input
              id="exp-company"
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="exp-location" className={labelClass}>
              Location
            </label>
            <input
              id="exp-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="exp-start" className={labelClass}>
              Start Date
            </label>
            <input
              id="exp-start"
              type="text"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="2026-06"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="exp-end" className={labelClass}>
              End Date
            </label>
            <input
              id="exp-end"
              type="text"
              disabled={isCurrent}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="2026-09"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="exp-bullets" className={labelClass}>
            Bullets (one per line)
          </label>
          <textarea
            id="exp-bullets"
            rows={4}
            value={bullets}
            onChange={(e) => setBullets(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-wrap gap-5">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Current role</span>
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={isPlaceholder}
              onChange={(e) => setIsPlaceholder(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            <span>Mark as placeholder</span>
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
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isPending} className={primaryButtonClass}>
            {isPending ? "Saving..." : editingId ? "Update experience" : "Add experience"}
          </button>
        </div>
      </form>
    </div>
  );
}
