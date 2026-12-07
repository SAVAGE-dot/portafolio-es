import type { MetadataRoute } from "next";
import { experiences } from "@/content/experiences";
import { projects } from "@/content/projects";
import { routing } from "@/i18n/routing";
import { getMetadataBase } from "@/lib/metadata";

/** Paths that exist once per locale. */
function localizedPaths() {
  return [
    "",
    "/projects",
    "/experiences",
    "/contact",
    ...projects.map((project) => `/projects/${project.slug}`),
    ...experiences.map((experience) => `/experiences/${experience.slug}`),
    ...experiences.map((experience) => `/showcase/${experience.slug}`),
  ];
}

/**
 * One entry per locale and path, each pointing to its translations. URLs must
 * be absolute, so the sitemap is empty until NEXT_PUBLIC_SITE_URL is set; no
 * placeholder domain is ever published.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getMetadataBase();
  if (!base) {
    return [];
  }

  const absolute = (locale: string, path: string) =>
    new URL(`/${locale}${path}`, base).toString();

  return localizedPaths().flatMap((path) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, absolute(locale, path)]),
    );
    return routing.locales.map((locale) => ({
      url: absolute(locale, path),
      alternates: { languages },
    }));
  });
}
