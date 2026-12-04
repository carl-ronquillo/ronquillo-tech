"use client";

import { useState } from "react";
import {
  GitHubMark,
  LinkedInMark,
  MailMark,
  ResumeCardMark,
} from "@/components/icons";
import type {
  ContributionDay,
  GithubContributionCalendar,
} from "@/lib/github";
import type { Contacts } from "@/lib/types";

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-fg/[0.06] border-fg/[0.04]",
  1: "bg-lime/25 border-lime/20",
  2: "bg-lime/48 border-lime/35",
  3: "bg-lime/74 border-lime/55",
  4: "bg-lime border-lime shadow-[0_0_8px_rgba(198,255,61,0.55)]",
};

interface GithubActivityProps {
  calendar: GithubContributionCalendar | null;
  contacts: Pick<Contacts, "email" | "linkedin_url" | "github_url">;
  embedded?: boolean;
}

export function GithubActivity({
  calendar,
  contacts,
  embedded = false,
}: GithubActivityProps) {
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const iconBtnClass =
    "inline-grid h-11 w-11 place-items-center rounded-xl border border-fg/12 bg-ink-950/80 text-fg-soft transition-all duration-250 hover:-translate-y-0.5 hover:border-lime/55 hover:text-lime hover:shadow-[0_0_22px_-6px_rgba(198,255,61,0.5)]";

  return (
    <div
      className={
        embedded ? "border-t border-fg/10 bg-ink-950/35" : "glass overflow-hidden"
      }
    >
      {/* Top Row: Square Social Icon Buttons + GitHub Handle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-fg/10 px-6 py-4 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={contacts.github_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
            className={iconBtnClass}
          >
            <GitHubMark className="h-[18px] w-[18px]" />
          </a>
          <a
            href={contacts.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            title="LinkedIn"
            className={iconBtnClass}
          >
            <LinkedInMark className="h-[18px] w-[18px]" />
          </a>
          <a
            href={`mailto:${contacts.email}`}
            aria-label={`Email ${contacts.email}`}
            title="Email"
            className={iconBtnClass}
          >
            <MailMark className="h-[18px] w-[18px]" />
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open resume PDF"
            title="Resume PDF"
            className={iconBtnClass}
          >
            <ResumeCardMark className="h-[18px] w-[18px]" />
          </a>
        </div>

        <a
          href={contacts.github_url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-10 items-center gap-2 font-mono text-xs tracking-wider text-mute transition-colors hover:text-lime"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_rgba(198,255,61,0.8)]" />
          <span>@{calendar?.username ?? "carl-ronquillo"}</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </a>
      </div>

      {/* Contribution Graph Body */}
      <div className="px-6 py-5 sm:px-8 sm:py-6 lg:px-10">
        {calendar && calendar.weeks.length > 0 ? (
          <>
            <p className="mb-2 font-mono text-[10px] tracking-wider text-mute uppercase md:hidden">
              Swipe graph horizontally →
            </p>
            <div className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="min-w-[660px]">
                {/* Month Labels Row */}
                <div
                  className="mb-2.5 grid gap-[3px] font-mono text-[11px] text-mute"
                  style={{
                    gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))`,
                  }}
                >
                  {calendar.weeks.map((_, wIdx) => {
                    const m = calendar.monthLabels.find(
                      (item) => item.weekIndex === wIdx
                    );
                    return (
                      <span
                        key={wIdx}
                        className="overflow-visible whitespace-nowrap"
                      >
                        {m ? m.label : ""}
                      </span>
                    );
                  })}
                </div>

                {/* 53 Weeks × 7 Days Grid */}
                <div
                  role="grid"
                  aria-label="GitHub contribution activity in the past 365 days"
                  className="grid gap-[3px]"
                  style={{
                    gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))`,
                  }}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  {calendar.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                      {week.map((day, dIdx) =>
                        day ? (
                          <button
                            key={day.date}
                            type="button"
                            aria-label={day.label}
                            title={day.label}
                            onMouseEnter={() => setHoveredDay(day)}
                            onFocus={() => setHoveredDay(day)}
                            onBlur={() => setHoveredDay(null)}
                            className={`aspect-square w-full rounded-[3px] border transition-transform duration-150 hover:scale-125 hover:border-fg/70 focus-visible:scale-125 ${LEVEL_CLASSES[day.level]}`}
                          />
                        ) : (
                          <span
                            key={`empty-${wIdx}-${dIdx}`}
                            aria-hidden="true"
                            className="aspect-square w-full rounded-[3px]"
                          />
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Readout & Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-mute">
              <p className="min-h-[1.25rem]">
                {hoveredDay ? (
                  <span className="text-fg-soft">{hoveredDay.label}</span>
                ) : (
                  <>
                    <span className="font-medium text-lime">
                      {calendar.total.toLocaleString()}
                    </span>{" "}
                    contributions in the past 365 days.
                  </>
                )}
              </p>

              <div
                aria-label="Contribution intensity legend"
                className="flex items-center gap-1.5 text-[11px]"
              >
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    aria-hidden="true"
                    className={`h-3 w-3 rounded-[3px] border ${LEVEL_CLASSES[lvl]}`}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 py-2 font-mono text-xs text-mute">
            <span>GitHub activity is currently unavailable.</span>
            <a
              href={contacts.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lime hover:underline"
            >
              View GitHub profile ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
