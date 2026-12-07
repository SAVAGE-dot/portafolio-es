import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";

function readSiteUrl(): URL | undefined {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return undefined;
    }
    return url;
  } catch {
    return undefined;
  }
}

export function getMetadataBase(): URL | undefined {
  return readSiteUrl();
}

export const SITE_NAME = "Ernesto Silva";

const OG_LOCALES: Record<AppLocale, string> = { es: "es_PE", en: "en_US" };

/** Open Graph wants language and region, for example "es_PE". */
export function ogLocale(locale: AppLocale): string {
  return OG_LOCALES[locale];
}

function titleText(title: Metadata["title"]): string | undefined {
  if (typeof title === "string") {
    return `${title} · ${SITE_NAME}`;
  }
  if (title && "absolute" in title) {
    return title.absolute;
  }
  return undefined;
}

/**
 * Adds Open Graph and Twitter card data derived from the page title and
 * description, so every page shares the same link-preview shape. There is no
 * preview image: none has been approved, and none is invented.
 */
export function withSocial(locale: AppLocale, metadata: Metadata): Metadata {
  const title = titleText(metadata.title);
  const description = metadata.description ?? undefined;

  return {
    ...metadata,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: ogLocale(locale),
      alternateLocale: routing.locales
        .filter((entry) => entry !== locale)
        .map(ogLocale),
      title,
      description,
    },
    twitter: { card: "summary", title, description },
  };
}

export function localizedAlternates(
  locale: AppLocale,
  pathname: string,
): NonNullable<Metadata["alternates"]> {
  const suffix = pathname === "/" ? "" : pathname;
  const languages: Record<string, string> = {};

  for (const entry of routing.locales) {
    languages[entry] = `/${entry}${suffix}`;
  }

  languages["x-default"] = `/${routing.defaultLocale}${suffix}`;

  return {
    canonical: `/${locale}${suffix}`,
    languages,
  };
}
