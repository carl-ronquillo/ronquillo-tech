import { cacheLife, cacheTag } from "next/cache";

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export interface GithubContributionCalendar {
  username: string;
  total: number;
  weeks: (ContributionDay | null)[][];
  monthLabels: { label: string; weekIndex: number }[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function extractGithubUsername(githubUrl: string): string | null {
  try {
    const parsed = new URL(githubUrl);
    if (!parsed.hostname.toLowerCase().includes("github.com")) return null;
    const first = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    return /^[a-zA-Z0-9-]{1,39}$/.test(first) ? first : null;
  } catch {
    return null;
  }
}

function formatReadableDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = MONTHS[month];
  if (!monthName || Number.isNaN(day) || Number.isNaN(year)) return iso;
  return `${monthName} ${day}, ${year}`;
}

function buildCalendar(
  username: string,
  days: ContributionDay[],
  totalOverride?: number
): GithubContributionCalendar | null {
  if (days.length === 0) return null;

  days.sort((a, b) => a.date.localeCompare(b.date));

  const weeks: (ContributionDay | null)[][] = [];
  let currentWeek: (ContributionDay | null)[] = new Array<ContributionDay | null>(
    7
  ).fill(null);

  for (const day of days) {
    const d = new Date(`${day.date}T00:00:00Z`);
    const dow = d.getUTCDay(); // 0 = Sunday .. 6 = Saturday
    if (dow === 0 && currentWeek.some((c) => c !== null)) {
      weeks.push(currentWeek);
      currentWeek = new Array<ContributionDay | null>(7).fill(null);
    }
    currentWeek[dow] = day;
  }
  if (currentWeek.some((c) => c !== null)) {
    weeks.push(currentWeek);
  }

  // Month labels placed above the first week a month starts (min 3 weeks spacing so labels never overlap)
  const monthLabels: { label: string; weekIndex: number }[] = [];
  let lastMonth = -1;
  let lastWeekIdx = -4;

  weeks.forEach((week, weekIndex) => {
    const firstValid = week.find((c): c is ContributionDay => c !== null);
    if (!firstValid) return;
    const m = Number(firstValid.date.slice(5, 7)) - 1;
    if (m !== lastMonth && weekIndex - lastWeekIdx >= 3) {
      const name = MONTHS[m];
      if (name) {
        monthLabels.push({ label: name, weekIndex });
        lastMonth = m;
        lastWeekIdx = weekIndex;
      }
    }
  });

  const summed = days.reduce((acc, d) => acc + d.count, 0);
  const total =
    typeof totalOverride === "number" && totalOverride >= 0
      ? totalOverride
      : summed;

  return { username, total, weeks, monthLabels };
}

function parseGithubHtml(
  username: string,
  html: string
): GithubContributionCalendar | null {
  const totalMatch = /([0-9,]+)\s+contributions?\s+in the last year/i.exec(
    html
  );
  const total = totalMatch?.[1]
    ? Number(totalMatch[1].replace(/,/g, ""))
    : undefined;

  // Map tooltip text by cell id: for="contribution-day-component-..."
  const tooltipCounts = new Map<string, { count: number; text: string }>();
  const tipRe = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tipRe.exec(html)) !== null) {
    const forId = tipMatch[1] ?? "";
    const text = (tipMatch[2] ?? "").trim();
    const numMatch = /^(\d+)\s+contribution/i.exec(text);
    const count = numMatch?.[1] ? Number(numMatch[1]) : 0;
    tooltipCounts.set(forId, { count, text });
  }

  const days: ContributionDay[] = [];
  const tdRe = /<td\b[^>]*class="ContributionCalendar-day"[^>]*>/g;
  let tdMatch: RegExpExecArray | null;
  while ((tdMatch = tdRe.exec(html)) !== null) {
    const tag = tdMatch[0];
    const dateM = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag);
    const levelM = /data-level="([0-4])"/.exec(tag);
    const idM = /\bid="([^"]+)"/.exec(tag);
    if (!dateM?.[1] || !levelM?.[1]) continue;

    const date = dateM[1];
    const level = Number(levelM[1]) as 0 | 1 | 2 | 3 | 4;
    const tip = idM?.[1] ? tooltipCounts.get(idM[1]) : undefined;
    const count = tip ? tip.count : level > 0 ? level : 0;
    const readableDate = formatReadableDate(date);
    const label =
      count === 0
        ? `No contributions on ${readableDate}`
        : `${count} contribution${count === 1 ? "" : "s"} on ${readableDate}`;

    days.push({ date, count, level, label });
  }

  return buildCalendar(username, days, total);
}

export async function getGithubContributions(
  githubUrl: string
): Promise<GithubContributionCalendar | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("portfolio:github");

  const username = extractGithubUsername(githubUrl);
  if (!username) return null;

  // Primary: official GitHub public contributions HTML fragment (no API key needed)
  try {
    const res = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      {
        headers: {
          "User-Agent": "carlronquillo-portfolio",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (res.ok) {
      const html = await res.text();
      const parsed = parseGithubHtml(username, html);
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to JSON fallback
  }

  // Fallback: public GitHub contributions JSON endpoint
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      total?: { lastYear?: number };
      contributions?: Array<{ date: string; count: number; level: number }>;
    };
    const days: ContributionDay[] = (json.contributions ?? []).map((c) => {
      const level = Math.max(0, Math.min(4, Math.round(c.level))) as
        | 0
        | 1
        | 2
        | 3
        | 4;
      const readableDate = formatReadableDate(c.date);
      return {
        date: c.date,
        count: c.count,
        level,
        label:
          c.count === 0
            ? `No contributions on ${readableDate}`
            : `${c.count} contribution${c.count === 1 ? "" : "s"} on ${readableDate}`,
      };
    });
    return buildCalendar(username, days, json.total?.lastYear);
  } catch {
    return null;
  }
}
