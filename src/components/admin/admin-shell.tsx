"use client";

import { useState } from "react";
import Link from "next/link";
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
      <header className="border-b border-cream-50/15 bg-navy-900 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs tracking-[0.16em] text-amber uppercase">
              Ronquillo Tech / Admin
            </span>
            <p className="font-mono text-[11px] text-haze">{adminEmail}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-11 items-center rounded-full border border-cream-50/20 px-4 font-mono text-xs text-cream-50 hover:border-cream-50/40"
            >
              View site ↗
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-full bg-navy-800 px-4 font-mono text-xs text-cream-100 hover:bg-navy-700"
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
                      ? "bg-cream-50 font-medium text-navy-950"
                      : "bg-navy-900 text-haze hover:bg-navy-800 hover:text-cream-50"
                  }`}
                >
                  <span>{sec.label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-amber"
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
          className="rounded-3xl border border-cream-50/12 bg-navy-900 p-5 sm:p-6 md:col-span-9"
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
        className="fixed right-0 bottom-0 left-0 z-30 flex overflow-x-auto border-t border-cream-50/15 bg-navy-900 px-2 py-1.5 md:hidden"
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
                  ? "bg-cream-50 font-medium text-navy-950"
                  : "text-haze"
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
