import type { MetadataRoute } from "next";

import { projects } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://leningoud.netlify.app",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projects.map(({ slug }) => ({ url: `https://leningoud.netlify.app/projects/${slug}` })),
  ];
}
