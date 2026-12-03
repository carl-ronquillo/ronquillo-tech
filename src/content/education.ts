export interface EducationItem {
  readonly institution: string;
  readonly degree: string;
  readonly period: string;
  readonly location: string;
}

export const EDUCATION: readonly EducationItem[] = [
  {
    institution: "Pamantasan ng Lungsod ng Pasig",
    degree: "Bachelor of Science in Computer Science",
    period: "2023 \u2013 Present",
    location: "Pasig City, Philippines",
  },
] as const;
