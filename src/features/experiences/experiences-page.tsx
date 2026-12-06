import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import { ExperienceGallery } from "./experience-gallery";

const categories = [
  { key: "enterprise", href: "/projects#projects-professional" },
  { key: "independent", href: "/projects#projects-independent" },
  { key: "experiences", href: null },
  { key: "engineering", href: "/projects/legacy-modernization" },
] as const;

export async function ExperiencesPage() {
  const t = await getTranslations("Experiences");

  return (
    <Container className="flex flex-col gap-10 py-[var(--section-space)]">
      <header className="max-w-3xl">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h1 className="mt-4 font-display text-display-l text-balance">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-[65ch] text-body-l text-secondary">
          {t("intro")}
        </p>
        <p className="mt-4 max-w-[65ch] text-body-sm text-secondary">
          {t("scope")}
        </p>
      </header>

      <nav aria-label={t("categories.label")} data-category-rail>
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.key}>
              {category.href ? (
                <Link
                  href={category.href}
                  className="inline-flex min-h-11 items-center border border-border px-4 font-mono text-label text-secondary uppercase hover:border-primary hover:text-foreground"
                >
                  {t(`categories.${category.key}`)}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="inline-flex min-h-11 items-center border border-primary px-4 font-mono text-label text-foreground uppercase"
                >
                  {t(`categories.${category.key}`)}
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <ExperienceGallery />

      <p className="max-w-[65ch] text-body-sm text-muted">{t("growth")}</p>
    </Container>
  );
}
