import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getExperience, type ExperienceSlug } from "@/content/experiences";
import { routing, type AppLocale } from "@/i18n/routing";
import { localizedAlternates, ogLocale } from "@/lib/metadata";

/**
 * Shared pieces of the per-brand showcase routes.
 *
 * Every brand has its own static route segment (`showcase/<slug>/page.tsx`)
 * that imports its site component directly. That keeps each brand's
 * stylesheet and font preloads out of the other eleven pages. A single
 * dynamic `[slug]` route with a loader registry bundled all of them into
 * every showcase.
 */

export function showcaseLocaleParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export function showcaseViewport(slug: ExperienceSlug): Viewport {
  const experience = getExperience(slug);
  return experience ? { themeColor: experience.themeColor } : {};
}

export async function showcaseMetadata(
  params: Promise<{ locale: string }>,
  slug: ExperienceSlug,
): Promise<Metadata> {
  const { locale } = await params;
  const experience = getExperience(slug);
  if (!hasLocale(routing.locales, locale) || !experience) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Experiences.items" });
  const title = `${experience.brand} · ${t(`${experience.slug}.tagline`)}`;
  const description = t(`${experience.slug}.description`);

  return {
    title,
    description,
    alternates: localizedAlternates(locale, `/showcase/${experience.slug}`),
    openGraph: {
      type: "website",
      title,
      description,
      siteName: experience.brand,
      locale: ogLocale(locale),
      alternateLocale: routing.locales
        .filter((entry) => entry !== locale)
        .map(ogLocale),
    },
    twitter: { card: "summary", title, description },
  };
}

/** Resolves and validates the locale of a showcase page. */
export async function showcaseLocale(
  params: Promise<{ locale: string }>,
): Promise<AppLocale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  return locale;
}
