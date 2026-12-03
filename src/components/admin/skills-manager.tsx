"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createSkillAction,
  createSkillCategoryAction,
  deleteSkillAction,
  deleteSkillCategoryAction,
  renameSkillCategoryAction,
  reorderItemsAction,
  type ActionResult,
} from "@/app/admin/actions";
import type { SkillCategory } from "@/lib/types";
import {
  dangerButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBanner,
} from "./admin-ui";

export function SkillsManager({
  categories,
}: {
  categories: SkillCategory[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSkillByCat, setNewSkillByCat] = useState<Record<string, string>>({});
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    startTransition(async () => {
      const res = await createSkillCategoryAction(newCategoryName);
      setStatus(res);
      if (res.ok) {
        setNewCategoryName("");
        router.refresh();
      }
    });
  };

  const handleMoveCategory = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const ids = categories.map((c) => c.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved!);
    startTransition(async () => {
      const res = await reorderItemsAction("skill_categories", ids);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  const handleMoveSkill = (cat: SkillCategory, index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= cat.skills.length) return;
    const ids = cat.skills.map((s) => s.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved!);
    startTransition(async () => {
      const res = await reorderItemsAction("skills", ids);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-cream-50/12 pb-4">
        <h2 className="font-display text-xl font-light text-cream-50">
          Skills & Categories
        </h2>
        <p className="mt-1 text-sm text-haze">
          Add, rename, reorder, or remove skill categories and individual skills.
        </p>
      </div>

      <StatusBanner status={status} />

      <form onSubmit={handleAddCategory} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="New category name (e.g. Cloud & DevOps)"
          aria-label="New category name"
          className={`${inputClass} mt-0 flex-1`}
        />
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          Add category
        </button>
      </form>

      <div className="space-y-4">
        {categories.map((cat, cIdx) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-cream-50/12 bg-navy-950/60 p-4 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-50/10 pb-3">
              {editingCatId === cat.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editingCatName}
                    onChange={(e) => setEditingCatName(e.target.value)}
                    className={`${inputClass} mt-0 max-w-xs`}
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      startTransition(async () => {
                        const res = await renameSkillCategoryAction(
                          cat.id,
                          editingCatName
                        );
                        setStatus(res);
                        if (res.ok) {
                          setEditingCatId(null);
                          router.refresh();
                        }
                      });
                    }}
                    className={primaryButtonClass}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCatId(null)}
                    className={secondaryButtonClass}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <h3 className="font-display text-base font-normal text-cream-50">
                  {cat.name}
                </h3>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPending || cIdx === 0}
                  onClick={() => handleMoveCategory(cIdx, -1)}
                  aria-label={`Move ${cat.name} up`}
                  className={secondaryButtonClass}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={isPending || cIdx === categories.length - 1}
                  onClick={() => handleMoveCategory(cIdx, 1)}
                  aria-label={`Move ${cat.name} down`}
                  className={secondaryButtonClass}
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(cat.id);
                    setEditingCatName(cat.name);
                  }}
                  className={secondaryButtonClass}
                >
                  Rename
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    if (!confirm(`Delete category "${cat.name}" and all its skills?`)) {
                      return;
                    }
                    startTransition(async () => {
                      const res = await deleteSkillCategoryAction(cat.id);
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

            <div className="flex flex-wrap gap-2">
              {cat.skills.map((skill, sIdx) => (
                <div
                  key={skill.id}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-cream-50/15 bg-navy-800 px-3 py-1 font-mono text-xs text-cream-100"
                >
                  <span>{skill.name}</span>
                  <button
                    type="button"
                    disabled={isPending || sIdx === 0}
                    onClick={() => handleMoveSkill(cat, sIdx, -1)}
                    aria-label={`Move ${skill.name} left`}
                    className="min-h-8 min-w-8 rounded-full px-1 text-haze hover:text-cream-50 disabled:opacity-30"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={isPending || sIdx === cat.skills.length - 1}
                    onClick={() => handleMoveSkill(cat, sIdx, 1)}
                    aria-label={`Move ${skill.name} right`}
                    className="min-h-8 min-w-8 rounded-full px-1 text-haze hover:text-cream-50 disabled:opacity-30"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      startTransition(async () => {
                        const res = await deleteSkillAction(skill.id);
                        setStatus(res);
                        if (res.ok) router.refresh();
                      });
                    }}
                    aria-label={`Remove ${skill.name}`}
                    className="min-h-8 min-w-8 rounded-full px-1 text-red-300 hover:text-red-100"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newSkillByCat[cat.id] ?? ""}
                onChange={(e) =>
                  setNewSkillByCat((prev) => ({
                    ...prev,
                    [cat.id]: e.target.value,
                  }))
                }
                placeholder={`Add skill to ${cat.name}`}
                aria-label={`Add skill to ${cat.name}`}
                className={`${inputClass} mt-0 flex-1`}
              />
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  const val = (newSkillByCat[cat.id] ?? "").trim();
                  if (!val) return;
                  startTransition(async () => {
                    const res = await createSkillAction(cat.id, val);
                    setStatus(res);
                    if (res.ok) {
                      setNewSkillByCat((prev) => ({ ...prev, [cat.id]: "" }));
                      router.refresh();
                    }
                  });
                }}
                className={secondaryButtonClass}
              >
                Add skill
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
