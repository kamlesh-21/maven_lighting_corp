
import type { MetadataRoute } from "next";
import { getAllStudioArticles } from "./lib/studio-content";

const baseUrl = "https://mavendecoratives.com";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllStudioArticles();

  const latestArticleDate = articles.reduce<Date | undefined>((latest, article) => {
    const candidate = new Date(article.updatedAt ?? article.publishedAt);

    if (Number.isNaN(candidate.getTime())) return latest;
    if (!latest || candidate > latest) return candidate;

    return latest;
  }, undefined);

  return [
    {
      url: baseUrl,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/studio`,
      ...(latestArticleDate ? { lastModified: latestArticleDate } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articles.flatMap((article) => {
      const lastModified = new Date(article.updatedAt ?? article.publishedAt);

      if (Number.isNaN(lastModified.getTime())) return [];

      return [{
        url: `${baseUrl}/studio/${article.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }];
    }),
  ];
}
