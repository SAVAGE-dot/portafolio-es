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
