"use client";

import type { ActionResult } from "@/app/admin/actions";

export function StatusBanner({ status }: { status: ActionResult | null }) {
  if (!status) return null;

  return status.ok ? (
    <div
      role="status"
      className="rounded-2xl border border-emerald-400/35 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
    >
      {status.message}
    </div>
  ) : (
    <div
      role="alert"
      className="rounded-2xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
    >
      {status.error}
    </div>
  );
}

/**
 * Resize an image file client-side to at most maxDim px on its longest side
 * (used for profile photo max 512px before upload).
 */
export async function resizeImageClient(
  file: File,
  maxDim = 512
): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;

  if (width <= maxDim && height <= maxDim) {
    bitmap.close();
    return file;
  }

  const ratio = Math.min(maxDim / width, maxDim / height);
  const targetW = Math.max(1, Math.round(width * ratio));
  const targetH = Math.max(1, Math.round(height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }

  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const outputType = file.type === "image/png" ? "image/png" : "image/webp";
  const ext = outputType === "image/png" ? "png" : "webp";

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outputType, 0.88)
  );
  if (!blob) return file;

  const baseName = file.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.${ext}`, { type: outputType });
}

export const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-cream-50/20 bg-navy-950 px-3.5 py-2 text-sm text-cream-50 placeholder:text-haze/60";

export const labelClass =
  "block font-mono text-xs tracking-wider text-cream-100 uppercase";

export const primaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-cream-50 px-5 py-2 font-mono text-xs font-medium tracking-wider text-navy-950 uppercase transition-colors hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-cream-50/20 bg-navy-800 px-4 py-2 font-mono text-xs tracking-wider text-cream-50 uppercase transition-colors hover:border-cream-50/40 hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50";

export const dangerButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-red-400/35 bg-red-950/30 px-4 py-2 font-mono text-xs tracking-wider text-red-200 uppercase transition-colors hover:bg-red-950/60 disabled:cursor-not-allowed disabled:opacity-50";
