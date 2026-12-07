"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  availableIndustries,
  availableStyles,
  experiencesByOrder,
  showcasePath,
  type Industry,
  type VisualStyle,
} from "@/content/experiences";
import { Link } from "@/i18n/navigation";
import { buttonClassName } from "@/components/ui/button";
import { ExperienceThumbnail } from "./experience-thumbnail";

type Choice<T extends string> = "all" | T;

const industryOptions = availableIndustries();
const styleOptions = availableStyles();

const chipClass =
  "min-h-11 border border-border px-4 font-mono text-label uppercase text-secondary aria-pressed:border-primary aria-pressed:text-foreground";

export function ExperienceGallery() {
  const t = useTranslations("Experiences");
  const locale = useLocale();
  const [industry, setIndustry] = useState<Choice<Industry>>("all");
  const [style, setStyle] = useState<Choice<VisualStyle>>("all");

  const visible = experiencesByOrder().filter(
    (experience) =>
      (industry === "all" || experience.industry === industry) &&
      (style === "all" || experience.styles.some((entry) => entry === style)),
  );

  return (
    <div data-experience-gallery className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <div
          role="group"
          aria-label={t("filters.industryLabel")}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="w-full font-mono text-caption text-muted uppercase sm:w-28">
            {t("filters.industryLabel")}
          </span>
          <button
            type="button"
            aria-pressed={industry === "all"}
            className={chipClass}
            onClick={() => setIndustry("all")}
          >
            {t("filters.allIndustries")}
          </button>
          {industryOptions.map((entry) => (
            <button
              key={entry}
              type="button"
              aria-pressed={industry === entry}
              className={chipClass}
              onClick={() => setIndustry(entry)}
            >
              {t(`industries.${entry}`)}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label={t("filters.styleLabel")}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="w-full font-mono text-caption text-muted uppercase sm:w-28">
            {t("filters.styleLabel")}
          </span>
          <button
            type="button"
            aria-pressed={style === "all"}
            className={chipClass}
            onClick={() => setStyle("all")}
          >
            {t("filters.allStyles")}
          </button>
          {styleOptions.map((entry) => (
            <button
              key={entry}
              type="button"
              aria-pressed={style === entry}
              className={chipClass}
              onClick={() => setStyle(entry)}
            >
              {t(`styles.${entry}`)}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p role="status" className="text-body text-secondary">
          {t("filters.empty")}
        </p>
      ) : (
        <ul className="grid gap-6 lg:grid-cols-2">
          {visible.map((experience) => (
            <li key={experience.slug} data-scroll-reveal>
              <article
                data-experience={experience.slug}
                data-spotlight
                className="flex h-full flex-col border border-border bg-background"
              >
                <div
                  data-thumb
                  className="aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface"
                >
                  <ExperienceThumbnail
                    slug={experience.slug}
                    className="block size-full"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
                  <p className="font-mono text-label text-accent uppercase">
                    {t(`industries.${experience.industry}`)}
                    {" · "}
                    {experience.styles
                      .map((entry) => t(`styles.${entry}`))
                      .join(", ")}
                  </p>
                  <div>
                    <h2 className="font-display text-heading-1">
                      {experience.brand}
                    </h2>
                    <p className="mt-1 font-display text-heading-3 text-secondary">
                      {t(`items.${experience.slug}.tagline`)}
                    </p>
                  </div>
                  <p className="max-w-[56ch] text-body-sm text-secondary">
                    {t(`items.${experience.slug}.description`)}
                  </p>
                  <dl className="grid gap-4 border-t border-border pt-5 text-body-sm">
                    <div>
                      <dt className="font-mono text-caption text-muted uppercase">
                        {t("card.artDirection")}
                      </dt>
                      <dd className="mt-1 max-w-[56ch] text-secondary">
                        {t(`items.${experience.slug}.artDirection`)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-caption text-muted uppercase">
                        {t("card.technologies")}
                      </dt>
                      <dd className="mt-2">
                        <ul className="flex flex-wrap gap-2">
                          {experience.technologies.map((technology) => (
                            <li
                              key={technology}
                              className="border border-border px-2 py-1 font-mono text-caption text-secondary"
                            >
                              {technology}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-caption text-muted uppercase">
                        {t("card.palette")}
                      </dt>
                      <dd className="mt-2 flex flex-wrap items-center gap-2">
                        {experience.palette.map((swatch) => (
                          <span
                            key={swatch.id}
                            title={t(`paletteNames.${swatch.id}`)}
                            style={{ background: swatch.hex }}
                            className="size-6 border border-border"
                          >
                            <span className="sr-only">
                              {t(`paletteNames.${swatch.id}`)}
                            </span>
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-wrap gap-3 pt-2">
                    <Link
                      href={`/experiences/${experience.slug}`}
                      className={buttonClassName("primary")}
                    >
                      {t("card.viewProject")}
                      <span className="sr-only"> · {experience.brand}</span>
                    </Link>
                    {/* A plain anchor on purpose: the showcase is a separate
                        root layout, so this is a full document navigation. */}
                    <a
                      href={`/${locale}${showcasePath(experience.slug)}`}
                      className={buttonClassName("secondary")}
                    >
                      {t("card.openSite")}
                      <span className="sr-only"> · {experience.brand}</span>
                    </a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
