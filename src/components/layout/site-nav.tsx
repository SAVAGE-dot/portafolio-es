"use client";

import { useTranslations } from "next-intl";
import { sectionNavigation } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

type SiteNavProps = {
  id?: string;
  className?: string;
  onNavigate?: () => void;
};

export function SiteNav({ id, className = "", onNavigate }: SiteNavProps) {
  const t = useTranslations("Nav");

  return (
    <nav id={id} aria-label={t("primary")} className={className}>
      <ul className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-1">
        {sectionNavigation.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="nav-link inline-flex min-h-11 items-center rounded-md px-3 text-body-sm text-secondary hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
