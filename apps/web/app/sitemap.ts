import type { MetadataRoute } from "next";

/**
 * Generates sitemap.xml for search engine indexing of shynne.app.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://shynne.app",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
