"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { logoutAction } from "@/app/admin/actions";
import type {
  Certificate,
  Contacts,
  Experience,
  Profile,
  Project,
  SiteSettings,
  SkillCategory,
} from "@/lib/types";
import { CertificatesManager } from "./certificates-manager";
import { ContactsManager } from "./contacts-manager";
import { ExperienceManager } from "./experience-manager";
import { ProfileManager } from "./profile-manager";
import { ProjectsManager } from "./projects-manager";
import { ResumeManager } from "./resume-manager";
import { SkillsManager } from "./skills-manager";

type AdminSection =
  | "profile"
  | "projects"
  | "skills"
  | "experience"
  | "certificates"
  | "contacts"
  | "resume";

const SECTIONS: { id: AdminSection; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "certificates", label: "Certificates" },
  { id: "contacts", label: "Contacts" },
  { id: "resume", label: "Resume" },
];

interface AdminShellProps {
  adminEmail: string;
  profile: Profile;
  contacts: Contacts;
  settings: SiteSettings;
  projects: Project[];
  skillCategories: SkillCategory[];
  certificates: Certificate[];
  experiences: Experience[];
}

export function AdminShell({
  adminEmail,
  profile,
  contacts,
  settings,
  projects,
  skillCategories,
  certificates,
  experiences,
}: AdminShellProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>("profile");

  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-8">
      {/* Top Bar */}
      <header className="border-b border-fg/15 bg-ink-900 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo size={34} />
            <div>
              <span className="font-mono text-xs tracking-[0.16em] text-lime uppercase">
                Admin
              </span>
              <p className="font-mono text-[11px] text-mute">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-11 items-center rounded-full border border-fg/20 px-4 font-mono text-xs text-fg hover:border-fg/40"
            >
              View site ↗
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-full bg-ink-800 px-4 font-mono text-xs text-fg-soft hover:bg-ink-700"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-6 md:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden md:col-span-3 md:block">
          <nav aria-label="Admin sections" className="sticky top-6 space-y-1.5">
            {SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex min-h-11 w-full items-center justify-between rounded-2xl px-4 font-mono text-xs tracking-wider uppercase transition-colors ${
                    active
                      ? "bg-fg font-medium text-ink-950"
                      : "bg-ink-900 text-mute hover:bg-ink-800 hover:text-fg"
                  }`}
                >
                  <span>{sec.label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-lime"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Section Panel */}
        <main
          id="main-content"
          className="rounded-3xl border border-fg/12 bg-ink-900 p-5 sm:p-6 md:col-span-9"
        >
          {activeSection === "profile" && <ProfileManager profile={profile} />}
          {activeSection === "projects" && (
            <ProjectsManager projects={projects} />
          )}
          {activeSection === "skills" && (
            <SkillsManager categories={skillCategories} />
          )}
          {activeSection === "experience" && (
            <ExperienceManager experiences={experiences} settings={settings} />
          )}
          {activeSection === "certificates" && (
            <CertificatesManager
              certificates={certificates}
              settings={settings}
            />
          )}
          {activeSection === "contacts" && (
            <ContactsManager contacts={contacts} />
          )}
          {activeSection === "resume" && <ResumeManager settings={settings} />}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile admin sections"
        className="fixed right-0 bottom-0 left-0 z-30 flex overflow-x-auto border-t border-fg/15 bg-ink-900 px-2 py-1.5 md:hidden"
      >
        {SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`min-h-11 shrink-0 rounded-full px-4 font-mono text-xs tracking-wider uppercase ${
                active
                  ? "bg-fg font-medium text-ink-950"
                  : "text-mute"
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
