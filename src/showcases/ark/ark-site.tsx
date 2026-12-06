import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { ArkHeroArt } from "./ark-art";
import { arkApproach } from "./ark-content";
import { ArkDashboard } from "./ark-dashboard";
import { arkDisplay, arkText } from "./ark-fonts";
import { ArkMap } from "./ark-map";
import { ArkNav } from "./ark-nav";
import { ArkSimProvider } from "./ark-sim";
import { ArkTerminal } from "./ark-terminal";
import styles from "./ark.module.css";

type ArkSiteProps = { locale: AppLocale };

export async function ArkSite({ locale }: ArkSiteProps) {
  const t = await getTranslations("Ark");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/ark`;

  return (
    <NextIntlClientProvider locale={locale} messages={{ Ark: messages.Ark }}>
      <div
        className={`${styles.root} ${arkDisplay.variable} ${arkText.variable}`}
        data-brand="ark"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <header className={styles.header}>
          <a href="#top" className={styles.logo} aria-label={t("nav.home")}>
            <span className={styles.logoMark} aria-hidden="true" />
            <span>ARK</span>
          </a>
          <ArkNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/ark`}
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
          <section id="top" className={styles.hero} aria-labelledby="ark-title">
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>{t("hero.kicker")}</p>
              <h1 id="ark-title" className={styles.heroTitle}>
                {t.rich("hero.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <div className={styles.actions}>
                <a className={styles.button} href="#map">
                  {t("hero.ctaMap")}
                </a>
                <a className={styles.buttonGhost} href="#terminal">
                  {t("hero.ctaTerminal")}
                </a>
              </div>
              <ul className={styles.chips}>
                <li>{t("hero.chips.nodes")}</li>
                <li>{t("hero.chips.threats")}</li>
                <li>{t("hero.chips.simulated")}</li>
              </ul>
            </div>
            <div className={styles.heroArt}>
              <ArkHeroArt className={styles.heroArtSvg} />
              <p className={styles.heroCaption}>{t("hero.caption")}</p>
            </div>
          </section>

          <ArkSimProvider>
            <section
              id="map"
              className={styles.section}
              aria-labelledby="ark-map-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("map.label")}</p>
                <h2 id="ark-map-title" className={styles.h2}>
                  {t("map.title")}
                </h2>
                <p className={styles.lede}>{t("map.intro")}</p>
              </header>
              <div data-reveal>
                <ArkMap />
              </div>
            </section>

            <section
              id="terminal"
              className={styles.section}
              aria-labelledby="ark-terminal-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("terminal.label")}</p>
                <h2 id="ark-terminal-title" className={styles.h2}>
                  {t("terminal.title")}
                </h2>
                <p className={styles.lede}>{t("terminal.intro")}</p>
              </header>
              <div data-reveal>
                <ArkTerminal />
              </div>
            </section>

            <section
              id="dashboard"
              className={styles.section}
              aria-labelledby="ark-dashboard-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("dashboard.label")}</p>
                <h2 id="ark-dashboard-title" className={styles.h2}>
                  {t("dashboard.title")}
                </h2>
                <p className={styles.lede}>{t("dashboard.intro")}</p>
              </header>
              <div data-reveal>
                <ArkDashboard />
              </div>
            </section>
          </ArkSimProvider>

          <section
            id="approach"
            className={styles.section}
            aria-labelledby="ark-approach-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.kicker}>{t("approach.label")}</p>
              <h2 id="ark-approach-title" className={styles.h2}>
                {t("approach.title")}
              </h2>
            </header>
            <ol className={styles.approach} data-reveal>
              {arkApproach.map((id, index) => (
                <li key={id}>
                  <span aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{t(`approach.items.${id}.title`)}</h3>
                  <p>{t(`approach.items.${id}.body`)}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>ARK</p>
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
