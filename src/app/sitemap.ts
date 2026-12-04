import type { MetadataRoute } from "next";
import { cacheTag } from "next/cache";
import { CACHE_TAGS, getPublicProjects } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag(CACHE_TAGS.projects);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app"
  ).replace(/\/+$/, "");

  const projects = await getPublicProjects();

  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: project.updated_at ? new Date(project.updated_at) : undefined,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectEntries,
  ];
}
