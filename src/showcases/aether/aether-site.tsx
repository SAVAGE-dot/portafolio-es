import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { aetherSteps } from "./aether-content";
import { aetherDisplay, aetherText } from "./aether-fonts";
import { AetherNav } from "./aether-nav";
import {
  AetherPlayground,
  AetherProvider,
  AetherStudies,
} from "./aether-playground";
import styles from "./aether.module.css";

type AetherSiteProps = { locale: AppLocale };

export async function AetherSite({ locale }: AetherSiteProps) {
  const t = await getTranslations("Aether");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/aether`;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Aether: messages.Aether }}
    >
      <div
        className={`${styles.root} ${aetherDisplay.variable} ${aetherText.variable}`}
        data-brand="aether"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <header className={styles.header}>
          <a
            href="#playground"
            className={styles.logo}
            aria-label={t("nav.home")}
          >
            <span className={styles.logoMark} aria-hidden="true" />
            AETHER
          </a>
          <AetherNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/aether`}
                hrefLang={entry}
                lang={entry}
                aria-current={entry === locale ? "true" : undefined}
              >
                {entry.toUpperCase()}
              </a>
            ))}
          </nav>
        </header>

        <main id="content">
          <AetherProvider>
            <section
              id="playground"
              className={styles.hero}
              aria-labelledby="aether-title"
            >
              <div className={styles.heroCopy}>
                <p className={styles.kicker}>{t("hero.kicker")}</p>
                <h1 id="aether-title" className={styles.heroTitle}>
                  {t.rich("hero.title", {
                    em: (chunks) => <em>{chunks}</em>,
                  })}
                </h1>
                <p className={styles.heroLede}>{t("hero.lede")}</p>
              </div>
              <AetherPlayground />
            </section>

            <section
              id="how"
              className={styles.section}
              aria-labelledby="aether-how-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("how.label")}</p>
                <h2 id="aether-how-title" className={styles.h2}>
                  {t("how.title")}
                </h2>
                <p className={styles.lede}>{t("how.intro")}</p>
              </header>
              <ol className={styles.steps} data-reveal>
                {aetherSteps.map((id, index) => (
                  <li key={id}>
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{t(`how.steps.${id}.title`)}</h3>
                    <p>{t(`how.steps.${id}.body`)}</p>
                  </li>
                ))}
              </ol>
              <ul className={styles.facts} data-reveal>
                <li>{t("how.facts.particles")}</li>
                <li>{t("how.facts.shaders")}</li>
                <li>{t("how.facts.model")}</li>
              </ul>
            </section>

            <section
              id="gallery"
              className={styles.section}
              aria-labelledby="aether-gallery-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("studies.label")}</p>
                <h2 id="aether-gallery-title" className={styles.h2}>
                  {t("studies.title")}
                </h2>
                <p className={styles.lede}>{t("studies.intro")}</p>
              </header>
              <AetherStudies />
            </section>
          </AetherProvider>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>AETHER</p>
          <p className={styles.footerNote}>{t("footer.note")}</p>
          <p>
            <a href={portfolioHref}>{t("footer.back")}</a>
          </p>
        </footer>
        <ShowcaseReveal />
      </div>
    </NextIntlClientProvider>
  );
}
