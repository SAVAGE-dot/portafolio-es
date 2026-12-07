import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand/brand-mark";
import { BrandWordmark } from "@/components/brand/brand-wordmark";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { contactHref } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";
import { SiteNav } from "./site-nav";
import { ThemeSwitcher } from "./theme-switcher";

export async function SiteHeader() {
  const t = await getTranslations("Nav");

  return (
    <header
      className="site-header sticky top-0 z-40 border-b border-border bg-background"
      style={{ viewTransitionName: "site-header" }}
    >
      <Container className="relative flex h-[var(--header-height)] items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <BrandMark className="size-8 shrink-0" title={t("home")} />
          <BrandWordmark className="hidden truncate md:inline" />
        </Link>
        <SiteNav className="hidden lg:block" />
        <div className="flex items-center justify-end gap-2">
          <Suspense fallback={<span className="hidden h-11 w-24 sm:block" />}>
            <LocaleSwitcher />
          </Suspense>
          <ThemeSwitcher />
          <div className="hidden lg:contents">
            <ButtonLink data-magnetic="" href={contactHref}>
              {t("contact")}
            </ButtonLink>
          </div>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
