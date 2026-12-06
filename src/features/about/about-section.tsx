import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionIndex } from "@/components/ui/section-index";
import { education, languages } from "@/content/education";
import { profile } from "@/content/profile";
import { AiWorkflow } from "./ai-workflow";

const practiceDomains = ["software", "product", "ai"] as const;

export async function AboutSection() {
  const t = await getTranslations("About");
  const profileCopy = await getTranslations("Profile");
  const languageNames = await getTranslations("Languages");
  const common = await getTranslations("Common");

  return (
    <Section id="about">
      <Container>
        <SectionIndex value={`03 / ${t("chapter")}`} />
        <SectionHeading id="about-title">{t("headline")}</SectionHeading>
        <p
          data-chapter-intro
          className="mt-6 max-w-[46rem] text-body-l text-secondary"
        >
          {t("narrative")}
        </p>
        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <article
            data-about-card
            className="border border-border p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="font-mono text-label text-accent uppercase">
              {t("philosophyTitle")}
            </h3>
            <p className="mt-5 max-w-[36rem] font-display text-heading-2">
              {t("philosophyBody")}
            </p>
          </article>
          <div className="grid gap-4 lg:col-span-5">
            <article data-about-card className="border border-border p-6">
              <h3 className="font-mono text-label text-muted uppercase">
                {t("sinceTitle")}
              </h3>
              <p className="mt-4 font-display text-display-l">
                {profile.experienceSince}
              </p>
              <p className="mt-3 text-body-sm text-secondary">
                {t("sinceBody")}
              </p>
            </article>
            <article data-about-card className="border border-border p-6">
              <h3 className="font-mono text-label text-muted uppercase">
                {t("locationTitle")}
              </h3>
              <p className="mt-4 font-display text-heading-2">
                {t("location")}
              </p>
            </article>
          </div>
          <article
            data-about-card
            className="border border-border p-6 sm:p-8 lg:col-span-5"
          >
            <h3 className="font-mono text-label text-muted uppercase">
              {t("expertiseTitle")}
            </h3>
            <ul
              aria-label={t("domainsLabel")}
              data-practice-domains
              className="mt-4 flex flex-col gap-2"
            >
              {practiceDomains.map((domain) => (
                <li
                  key={domain}
                  className="font-display text-heading-3 text-foreground"
                >
                  {t(`domains.${domain}`)}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-body text-secondary">
              {t("expertiseBody")}
            </p>
          </article>
          <article
            data-about-card
            className="border border-border p-6 sm:p-8 lg:col-span-4"
          >
            <h3 className="font-mono text-label text-muted uppercase">
              {profileCopy("education")}
            </h3>
            <p className="mt-4 font-display text-heading-3">
              {education.program}
            </p>
            <p className="mt-2 text-body-sm text-secondary">
              {education.institution}
            </p>
            <p className="mt-4 font-mono text-caption text-foreground">
              {education.startYear} — {common("present")}
            </p>
          </article>
          <article
            data-about-card
            className="border border-border p-6 sm:p-8 lg:col-span-3"
          >
            <h3 className="font-mono text-label text-muted uppercase">
              {profileCopy("languages")}
            </h3>
            <ul className="mt-4 flex flex-col gap-3">
              {languages.map((language) => (
                <li key={language.id}>
                  <p className="text-body-sm">{languageNames(language.id)}</p>
                  <p className="mt-1 text-body-sm text-muted">
                    {languageNames(language.levelId)}
                  </p>
                </li>
              ))}
            </ul>
          </article>
          <article
            data-about-card
            aria-labelledby="about-ai"
            className="grid gap-8 border border-border p-6 sm:p-8 lg:col-span-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-12"
          >
            <div>
              <h3
                id="about-ai"
                className="font-mono text-label text-accent uppercase"
              >
                {t("aiTitle")}
              </h3>
              <p className="mt-4 text-body text-secondary">{t("aiBody")}</p>
            </div>
            <AiWorkflow />
          </article>
        </div>
      </Container>
    </Section>
  );
}
