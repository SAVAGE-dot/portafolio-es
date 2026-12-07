import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import Image from "next/image";
import type { ReactNode } from "react";
import { routing, type AppLocale } from "@/i18n/routing";
import { cc0Url } from "../shared/photo-credits";
import { AurenHeroArt } from "./auren-art";
import { AurenAtelier } from "./auren-atelier";
import { aurenPhotoIds, aurenPhotos, aurenProcessSteps } from "./auren-content";
import { AurenExplorer } from "./auren-explorer";
import { aurenDisplay, aurenText } from "./auren-fonts";
import { AurenInquiry } from "./auren-inquiry";
import { AurenMotion } from "./auren-motion";
import { AurenNav } from "./auren-nav";
import styles from "./auren.module.css";

type AurenSiteProps = {
  locale: AppLocale;
};

const principles = ["light", "mass", "silence"] as const;

export async function AurenSite({ locale }: AurenSiteProps) {
  const t = await getTranslations("Auren");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/auren`;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Auren: messages.Auren }}
    >
      <div
        className={`${styles.root} ${aurenDisplay.variable} ${aurenText.variable}`}
        data-brand="auren"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <header className={styles.header}>
          <div className={styles.headerInner}>
            <a
              href="#top"
              className={styles.wordmark}
              aria-label={t("nav.home")}
            >
              AUREN
            </a>
            <AurenNav />
            <nav aria-label={t("nav.language")} className={styles.lang}>
              {routing.locales.map((entry) => (
                <a
                  key={entry}
                  href={`/${entry}/showcase/auren`}
                  hrefLang={entry}
                  lang={entry}
                  aria-current={entry === locale ? "true" : undefined}
                >
                  {entry.toUpperCase()}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main id="content">
          <section
            id="top"
            className={styles.hero}
            aria-labelledby="auren-title"
          >
            <div className={styles.heroCopy}>
              <p className={styles.label}>{t("hero.kicker")}</p>
              <h1 id="auren-title" className={styles.heroTitle}>
                {t.rich("hero.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h1>
              <p className={styles.lede}>{t("hero.lede")}</p>
              <div className={styles.actions}>
                <a className={styles.button} href="#projects">
                  {t("hero.ctaProjects")}
                </a>
                <a className={styles.buttonGhost} href="#atelier">
                  {t("hero.ctaAtelier")}
                </a>
              </div>
            </div>
            <figure className={styles.heroFigure}>
              <AurenHeroArt className={styles.heroArt} />
              <figcaption>{t("hero.caption")}</figcaption>
            </figure>
          </section>

          <section
            className={styles.manifesto}
            aria-labelledby="auren-manifesto"
          >
            <div className={styles.wrap}>
              <p className={styles.index} data-reveal>
                01 — {t("manifesto.label")}
              </p>
              <h2 id="auren-manifesto" className={styles.quote} data-reveal>
                {t.rich("manifesto.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h2>
              <ol className={styles.principles}>
                {principles.map((key, position) => (
                  <li key={key} data-reveal>
                    <span className={styles.numeral} aria-hidden="true">
                      {String(position + 1).padStart(2, "0")}
                    </span>
                    <h3>{t(`manifesto.principles.${key}.title`)}</h3>
                    <p>{t(`manifesto.principles.${key}.body`)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            className={styles.reference}
            aria-label={t("reference.label")}
          >
            <div className={styles.wrap}>
              <div className={styles.refGrid} data-reveal>
                {aurenPhotoIds.map((id) => (
                  <figure key={id} data-photo={id}>
                    <Image
                      src={aurenPhotos[id].src}
                      alt={t(`reference.items.${id}`)}
                      fill
                      sizes="(min-width: 900px) 40vw, 100vw"
                    />
                  </figure>
                ))}
              </div>
              <p className={styles.refCredit} data-reveal>
                {t.rich("reference.credit", {
                  license: (chunks) => (
                    <a href={cc0Url} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                })}{" "}
                {aurenPhotoIds.map((id, index) => (
                  <span key={id}>
                    {index > 0 ? " · " : ""}
                    <a
                      href={aurenPhotos[id].page}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {aurenPhotos[id].credit}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          </section>

          <section
            id="projects"
            className={styles.section}
            aria-labelledby="auren-projects"
          >
            <div className={styles.wrap}>
              <SectionHead
                index="02"
                id="auren-projects"
                label={t("projects.label")}
                title={t("projects.title")}
                intro={t("projects.intro")}
              />
              <div data-reveal>
                <AurenExplorer />
              </div>
            </div>
          </section>

          <section
            id="atelier"
            className={`${styles.section} ${styles.dark}`}
            aria-labelledby="auren-atelier"
          >
            <div className={styles.wrap}>
              <SectionHead
                index="03"
                id="auren-atelier"
                label={t("atelier.label")}
                title={t("atelier.title")}
                intro={t("atelier.intro")}
              />
              <div data-reveal>
                <AurenAtelier />
              </div>
            </div>
          </section>

          <section
            id="process"
            className={styles.section}
            aria-labelledby="auren-process"
          >
            <div className={styles.wrap}>
              <SectionHead
                index="04"
                id="auren-process"
                label={t("process.label")}
                title={t("process.title")}
                intro={t("process.intro")}
              />
              <ol className={styles.steps}>
                {aurenProcessSteps.map((step, position) => (
                  <li key={step} data-reveal>
                    <span className={styles.numeral} aria-hidden="true">
                      {String(position + 1).padStart(2, "0")}
                    </span>
                    <h3>{t(`process.steps.${step}.title`)}</h3>
                    <p>{t(`process.steps.${step}.body`)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            id="contact"
            className={`${styles.section} ${styles.contact}`}
            aria-labelledby="auren-contact"
          >
            <div className={`${styles.wrap} ${styles.contactGrid}`}>
              <div data-reveal>
                <p className={styles.index}>05 — {t("contact.label")}</p>
                <h2 id="auren-contact" className={styles.h2}>
                  {t("contact.title")}
                </h2>
                <p className={styles.sectionIntro}>{t("contact.intro")}</p>
              </div>
              <div data-reveal>
                <AurenInquiry />
              </div>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <div className={styles.wrap}>
            <p className={styles.footerNote}>{t("footer.note")}</p>
            <p>
              <a href={portfolioHref}>{t("footer.back")}</a>
            </p>
          </div>
          <p className={styles.bigMark} aria-hidden="true">
            AUREN
          </p>
        </footer>
        <AurenMotion />
      </div>
    </NextIntlClientProvider>
  );
}

function SectionHead({
  index,
  id,
  label,
  title,
  intro,
}: {
  index: string;
  id: string;
  label: string;
  title: ReactNode;
  intro: string;
}) {
  return (
    <header className={styles.sectionHead} data-reveal>
      <p className={styles.index}>
        {index} — {label}
      </p>
      <h2 id={id} className={styles.h2}>
        {title}
      </h2>
      <p className={styles.sectionIntro}>{intro}</p>
    </header>
  );
}
