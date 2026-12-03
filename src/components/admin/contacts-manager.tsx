"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateContactsAction, type ActionResult } from "@/app/admin/actions";
import type { Contacts } from "@/lib/types";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  StatusBanner,
} from "./admin-ui";

export function ContactsManager({ contacts }: { contacts: Contacts }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<ActionResult | null>(null);

  const [email, setEmail] = useState(contacts.email);
  const [linkedinUrl, setLinkedinUrl] = useState(contacts.linkedin_url);
  const [githubUrl, setGithubUrl] = useState(contacts.github_url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    startTransition(async () => {
      const fd = new FormData();
      fd.set("email", email);
      fd.set("linkedin_url", linkedinUrl);
      fd.set("github_url", githubUrl);

      const res = await updateContactsAction(fd);
      setStatus(res);
      if (res.ok) router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-cream-50/12 pb-4">
        <h2 className="font-display text-xl font-light text-cream-50">
          Contacts
        </h2>
        <p className="mt-1 text-sm text-haze">
          Update public email, LinkedIn, and GitHub links.
        </p>
      </div>

      <StatusBanner status={status} />

      <div>
        <label htmlFor="contacts-email" className={labelClass}>
          Email
        </label>
        <input
          id="contacts-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contacts-linkedin" className={labelClass}>
          LinkedIn URL
        </label>
        <input
          id="contacts-linkedin"
          type="url"
          required
          value={linkedinUrl}
          onChange={(e) => setLinkedinUrl(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contacts-github" className={labelClass}>
          GitHub URL
        </label>
        <input
          id="contacts-github"
          type="url"
          required
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? "Saving..." : "Save contacts"}
        </button>
      </div>
    </form>
  );
}
