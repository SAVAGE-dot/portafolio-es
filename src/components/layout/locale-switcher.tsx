"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { getPathname, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type LocaleSwitcherProps = {
  className?: string;
};

export function LocaleSwitcher({ className = "" }: LocaleSwitcherProps) {
  const t = useTranslations("Locale");
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.toString();
  const suffix = query ? `?${query}` : "";

  return (
    <nav
      aria-label={t("label")}
      className={`flex items-center gap-1 ${className}`}
    >
      {routing.locales.map((entry) => {
        const active = locale === entry;
        const short = entry === "es" ? t("esShort") : t("enShort");

        return (
          // A plain anchor on purpose: another locale is another root layout, so
          // Next would fetch the page and then fall back to a document load. The
          // browser navigates directly and the `@view-transition` rule animates it.
          <a
            key={entry}
            href={`${getPathname({ href: pathname, locale: entry })}${suffix}`}
            hrefLang={entry}
            lang={entry}
            aria-current={active ? "true" : undefined}
            aria-label={`${short}, ${t(entry)}`}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 font-mono text-label ${
              active
                ? "bg-surface-elevated text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {short}
          </a>
        );
      })}
    </nav>
  );
}
