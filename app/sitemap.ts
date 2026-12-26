import type { MetadataRoute } from "next";
import { allDocs, docHref } from "@/lib/docs/registry";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, priority: 1.0 },
    { url: `${site.url}/demo`, priority: 0.8 },
  ];

  const docRoutes: MetadataRoute.Sitemap = allDocs.map((page) => ({
    url: `${site.url}${docHref(page)}`,
    priority: page.slug === "" ? 0.9 : page.slug.startsWith("reference/api/") ? 0.5 : 0.7,
  }));

  return [...staticRoutes, ...docRoutes];
}
