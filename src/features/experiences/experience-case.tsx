import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { buttonClassName } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { getExperience, showcasePath } from "@/content/experiences";
import { ExperienceThumbnail } from "./experience-thumbnail";

type ExperienceCaseProps = {
  slug: string;
};

const interactionKeys = ["first", "second", "third", "fourth"] as const;
const qualityKeys = ["accessibility", "motion", "performance", "seo"] as const;

export async function ExperienceCase({ slug }: ExperienceCaseProps) {
  const experience = getExperience(slug);
  if (!experience) {
    notFound();
  }

  const t = await getTranslations("Experiences");
  const locale = await getLocale();
  const siteHref = `/${locale}${showcasePath(experience.slug)}`;
  const base = `items.${experience.slug}` as const;

  return (
    <Container className="flex flex-col gap-14 py-[var(--section-space)]">
      <header
        data-experience-case={experience.slug}
        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end"
      >
        <div className="flex flex-col gap-5">
          <Eyebrow>
            {t(`industries.${experience.industry}`)}
            {" · "}
            {experience.styles.map((entry) => t(`styles.${entry}`)).join(", ")}
          </Eyebrow>
          <h1 className="font-display text-display-l text-balance">
            {experience.brand}
          </h1>
          <p className="font-display text-heading-2 text-secondary">
            {t(`${base}.tagline`)}
          </p>
          <p className="max-w-[60ch] text-body-l text-secondary">
            {t(`${base}.description`)}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a href={siteHref} className={buttonClassName("primary")}>
              {t("case.openSite")}
            </a>
            <TextLink href="/experiences">{t("case.back")}</TextLink>
          </div>
        </div>
        <figure className="overflow-hidden border border-border bg-surface">
          <div className="aspect-[4/3] w-full">
            <ExperienceThumbnail
              slug={experience.slug}
              className="block size-full"
            />
          </div>
          <figcaption className="border-t border-border px-4 py-3 font-mono text-caption text-muted uppercase">
            {t("case.previewLabel")}
          </figcaption>
        </figure>
      </header>

      <section
        aria-labelledby="case-brief"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      >
        <h2 id="case-brief" className="font-display text-heading-2">
          {t("case.briefTitle")}
        </h2>
        <p className="max-w-[65ch] text-body text-secondary">
          {t(`${base}.brief`)}
        </p>
      </section>

      <section
        aria-labelledby="case-direction"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      >
        <h2 id="case-direction" className="font-display text-heading-2">
          {t("case.directionTitle")}
        </h2>
        <div className="flex flex-col gap-8">
          <p className="max-w-[65ch] text-body text-secondary">
            {t(`${base}.artDirection`)}
          </p>
          <div>
            <h3 className="font-mono text-label text-muted uppercase">
              {t("case.paletteTitle")}
            </h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {experience.palette.map((swatch) => (
                <li key={swatch.id} className="flex flex-col gap-2">
                  <span
                    aria-hidden="true"
                    style={{ background: swatch.hex }}
                    className="block h-14 border border-border"
                  />
                  <span className="text-body-sm">
                    {t(`paletteNames.${swatch.id}`)}
                  </span>
                  <span className="font-mono text-caption text-muted uppercase">
                    {swatch.hex}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono text-label text-muted uppercase">
              {t("case.typographyTitle")}
            </h3>
            <dl className="mt-3 grid gap-3 text-body-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{t("case.displayFont")}</dt>
                <dd>{experience.fonts.display}</dd>
              </div>
              <div>
                <dt className="text-muted">{t("case.textFont")}</dt>
                <dd>{experience.fonts.text}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="case-interactions">
        <h2 id="case-interactions" className="font-display text-heading-2">
          {t("case.interactionsTitle")}
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {interactionKeys.map((key) => (
            <li key={key} className="border border-border p-6">
              <h3 className="font-display text-heading-3">
                {t(`${base}.interactions.${key}.title`)}
              </h3>
              <p className="mt-2 max-w-[56ch] text-body-sm text-secondary">
                {t(`${base}.interactions.${key}.body`)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="case-quality"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      >
        <h2 id="case-quality" className="font-display text-heading-2">
          {t("case.qualityTitle")}
        </h2>
        <dl className="grid gap-5 sm:grid-cols-2">
          {qualityKeys.map((key) => (
            <div key={key} className="border-t border-border pt-4">
              <dt className="font-mono text-label text-muted uppercase">
                {t(`case.qualityLabels.${key}`)}
              </dt>
              <dd className="mt-2 text-body-sm text-secondary">
                {t(`${base}.quality.${key}`)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby="case-stack"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      >
        <h2 id="case-stack" className="font-display text-heading-2">
          {t("case.stackTitle")}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {experience.technologies.map((technology) => (
            <li
              key={technology}
              className="border border-border px-3 py-1.5 font-mono text-caption text-secondary"
            >
              {technology}
            </li>
          ))}
        </ul>
      </section>

      <aside
        aria-labelledby="case-nature"
        className="border border-border bg-surface p-6 sm:p-8"
      >
        <h2 id="case-nature" className="font-display text-heading-3">
          {t("case.natureTitle")}
        </h2>
        <p className="mt-3 max-w-[70ch] text-body-sm text-secondary">
          {t("case.natureBody")}
        </p>
      </aside>
    </Container>
  );
}
