import type { Project } from "./types";

export function formatDuration(item: {
  start_date: string | null;
  end_date: string | null;
  is_ongoing?: boolean;
  is_current?: boolean;
  duration_label?: string | null;
}): string {
  if (item.duration_label && item.duration_label.trim().length > 0) {
    return item.duration_label;
  }

  const start = formatDateToken(item.start_date);
  const ongoing = Boolean(item.is_ongoing || item.is_current);
  const end = ongoing ? "Present" : formatDateToken(item.end_date);

  if (start && end) {
    if (start === end) return start;
    return `${start} \u2013 ${end}`;
  }
  if (start) return start;
  if (end) return end;
  return "2026";
}

function formatDateToken(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Match YYYY-MM or YYYY-MM-DD
  const ymMatch = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(trimmed);
  if (ymMatch) {
    const year = ymMatch[1];
    const monthIdx = Number(ymMatch[2]) - 1;
    const months = [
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
    ];
    const monthName = months[monthIdx];
    return monthName ? `${monthName} ${year}` : year;
  }

  return trimmed;
}

export function formatTeam(project: Pick<Project, "team_type" | "team_size" | "team_members">): {
  label: string;
  members: string[];
} {
  if (project.team_type === "solo") {
    return {
      label: "Solo project",
      members:
        project.team_members.length > 0
          ? project.team_members
          : ["Carl C. Ronquillo"],
    };
  }

  return {
    label: `Team of ${project.team_size}`,
    members: project.team_members,
  };
}

export function formatIndexCode(prefix: string, index: number): string {
  return `${prefix}-${String(index + 1).padStart(2, "0")}`;
}
