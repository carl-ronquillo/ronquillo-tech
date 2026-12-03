"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction, type ActionResult } from "@/app/admin/actions";
import { getPublicStorageUrl } from "@/lib/supabase/config";
import type { Profile } from "@/lib/types";
import {
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  resizeImageClient,
  StatusBanner,
} from "./admin-ui";

export function ProfileManager({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);

  const [fullName, setFullName] = useState(profile.full_name);
  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [photoAlt, setPhotoAlt] = useState(profile.photo_alt ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const currentPhotoUrl = getPublicStorageUrl("media", profile.photo_path);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    startTransition(async () => {
      const fd = new FormData();
      fd.set("full_name", fullName);
      fd.set("headline", headline);
      fd.set("bio", bio);
      fd.set("location", location);
      fd.set("photo_alt", photoAlt);
      fd.set("remove_photo", String(removePhoto));

      if (selectedFile) {
        const resized = await resizeImageClient(selectedFile, 512);
        fd.set("photo_file", resized);
      }

      const res = await updateProfileAction(fd);
      setStatus(res);
      if (res.ok) {
        setSelectedFile(null);
        setRemovePhoto(false);
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-cream-50/12 pb-4">
        <h2 className="font-display text-xl font-light text-cream-50">
          Profile
        </h2>
        <p className="mt-1 text-sm text-haze">
          Manage your name, hero headline, bio, location, and avatar.
        </p>
      </div>

      <StatusBanner status={status} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-full-name" className={labelClass}>
            Full Name
          </label>
          <input
            id="profile-full-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="profile-location" className={labelClass}>
            Location
          </label>
          <input
            id="profile-location"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="profile-headline" className={labelClass}>
          Headline
        </label>
        <input
          id="profile-headline"
          type="text"
          required
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="profile-bio" className={labelClass}>
          Bio
        </label>
        <textarea
          id="profile-bio"
          rows={4}
          required
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="rounded-2xl border border-cream-50/12 bg-navy-950/60 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-cream-50/25 bg-navy-800">
              {currentPhotoUrl && !removePhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentPhotoUrl}
                  alt={photoAlt || fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-mono text-sm text-cream-50">CR</span>
              )}
            </div>
            <div>
              <p className="font-mono text-xs text-cream-100 uppercase">
                Profile Photo
              </p>
              <p className="mt-1 text-xs text-haze">
                Resized to max 512px before upload (JPEG, PNG, WebP, max 5 MB).
              </p>
            </div>
          </div>

          {currentPhotoUrl && (
            <button
              type="button"
              onClick={() => setRemovePhoto((prev) => !prev)}
              className={dangerButtonClass}
            >
              {removePhoto ? "Keep current photo" : "Remove photo"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-photo-file" className={labelClass}>
              Upload / Replace Photo
            </label>
            <input
              id="profile-photo-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] ?? null);
                setRemovePhoto(false);
              }}
              className="mt-1.5 block min-h-11 w-full text-xs text-haze file:mr-3 file:min-h-10 file:rounded-full file:border file:border-cream-50/20 file:bg-navy-800 file:px-4 file:font-mono file:text-xs file:text-cream-50"
            />
          </div>

          <div>
            <label htmlFor="profile-photo-alt" className={labelClass}>
              Photo Alt Text
            </label>
            <input
              id="profile-photo-alt"
              type="text"
              value={photoAlt}
              onChange={(e) => setPhotoAlt(e.target.value)}
              placeholder="Portrait of Carl C. Ronquillo"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? "Saving..." : "Save profile"}
        </button>
      </div>
    </form>
  );
}
