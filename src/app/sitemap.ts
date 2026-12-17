import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/projects";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/work", "/about", "/contact", ...PROJECTS.map((p) => `/work/${p.slug}`)];
  return paths.flatMap((p) =>
    (["en", "ar"] as const).map((l) => ({
      url: `${SITE.url}/${l}${p}`,
      lastModified: new Date("2026-12-17"),
      alternates: { languages: { en: `${SITE.url}/en${p}`, ar: `${SITE.url}/ar${p}` } },
    })),
  );
}
