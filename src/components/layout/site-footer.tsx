import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand/brand-mark";
import { BrandWordmark } from "@/components/brand/brand-wordmark";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { contactHref, sectionNavigation } from "@/config/navigation";
import { profile } from "@/content/profile";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Nav");
  const footer = await getTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <Container className="grid gap-8 py-8 md:grid-cols-[minmax(0,1.2fr)_auto] md:items-start">
        <div className="flex max-w-md flex-col gap-4">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark className="size-8" />
            <BrandWordmark />
          </Link>
          <p className="text-body text-secondary">{footer("title")}</p>
          <p className="font-mono text-caption text-muted uppercase">
            {footer("location")}
          </p>
        </div>
        <div className="flex flex-col gap-6 md:items-end">
          <nav aria-label={footer("navigation")}>
            <ul className="flex flex-col gap-2 md:items-end">
              {sectionNavigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center text-body-sm text-secondary hover:text-foreground"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink href={contactHref}>{t("contact")}</ButtonLink>
        </div>
        <p className="font-mono text-caption text-muted md:col-span-2">
          © {year} {profile.name}
        </p>
      </Container>
    </footer>
  );
}
