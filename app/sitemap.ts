import type { MetadataRoute } from "next";
import { PLAYABLE } from "@/lib/games";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/pranks`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...PLAYABLE.map((g) => ({
      url: `${SITE_URL}/pranks/${g.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: g.flagship ? 0.9 : 0.7,
    })),
    ...PLAYABLE.map((g) => ({
      url: `${SITE_URL}/demo/${g.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: g.flagship ? 0.8 : 0.6,
    })),
    { url: `${SITE_URL}/create`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
