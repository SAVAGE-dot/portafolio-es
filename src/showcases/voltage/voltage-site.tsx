import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { VoltageCar } from "./voltage-art";
import { VoltageChapters } from "./voltage-chapters";
import { VoltageCharge } from "./voltage-charge";
import { VoltageConfigurator } from "./voltage-configurator";
import { voltageChapters } from "./voltage-content";
import { voltageDisplay, voltageText } from "./voltage-fonts";
import { VoltageFlow } from "./voltage-flow";
import { VoltageInterestForm } from "./voltage-interest";
import { VoltageNav } from "./voltage-nav";
import styles from "./voltage.module.css";

type VoltageSiteProps = { locale: AppLocale };

const heroStats = voltageChapters.filter((chapter) => chapter.id !== "cabin");

export async function VoltageSite({ locale }: VoltageSiteProps) {
  const t = await getTranslations("Voltage");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/voltage`;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Voltage: messages.Voltage }}
    >
      <div
        className={`${styles.root} ${voltageDisplay.variable} ${voltageText.variable}`}
        data-brand="voltage"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <header className={styles.header}>
          <a href="#top" className={styles.wordmark} aria-label={t("nav.home")}>
            <span aria-hidden="true" className={styles.bolt} />
            VOLTAGE
          </a>
          <VoltageNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/voltage`}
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
          <section
            id="top"
            className={styles.hero}
            aria-labelledby="voltage-title"
            data-finish="ember"
          >
            <VoltageFlow className={styles.flow} />
            <p className={styles.giant} aria-hidden="true">
              VOLTAGE
            </p>
            <div className={styles.heroCopy}>
              <p className={styles.hud}>{t("hero.kicker")}</p>
              <h1 id="voltage-title" className={styles.heroTitle}>
                {t.rich("hero.title", { em: (chunks) => <em>{chunks}</em> })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <div className={styles.actions}>
                <a className={styles.button} href="#configure">
                  {t("hero.ctaConfigure")}
                </a>
                <a className={styles.buttonGhost} href="#charge">
                  {t("hero.ctaCharge")}
                </a>
              </div>
            </div>
            <VoltageCar className={styles.heroCar} />
            <ul className={styles.heroStats} aria-label={t("hero.statsLabel")}>
              {heroStats.map((stat) => (
                <li key={stat.id}>
                  <span className={styles.statValue}>{stat.value}</span>
                  <span className={styles.statUnit}>{stat.unit}</span>
                  <span className={styles.hud}>
                    {t(`chapters.items.${stat.id}.kicker`)}
                  </span>
                </li>
              ))}
            </ul>
            <p className={styles.heroNote}>{t("hero.note")}</p>
          </section>

          <section
            id="chapters"
            className={styles.section}
            aria-labelledby="voltage-chapters-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.hud}>01 · {t("chapters.label")}</p>
              <h2 id="voltage-chapters-title" className={styles.h2}>
                {t("chapters.title")}
              </h2>
              <p className={styles.lede}>{t("chapters.intro")}</p>
            </header>
            <div data-reveal>
              <VoltageChapters />
            </div>
          </section>

          <section
            id="configure"
            className={`${styles.section} ${styles.panelSection}`}
            aria-labelledby="voltage-configure-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.hud}>02 · {t("configure.label")}</p>
              <h2 id="voltage-configure-title" className={styles.h2}>
                {t("configure.title")}
              </h2>
              <p className={styles.lede}>{t("configure.intro")}</p>
            </header>
            <div data-reveal>
              <VoltageConfigurator />
            </div>
          </section>

          <section
            id="charge"
            className={styles.section}
            aria-labelledby="voltage-charge-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.hud}>03 · {t("charge.label")}</p>
              <h2 id="voltage-charge-title" className={styles.h2}>
                {t("charge.title")}
              </h2>
              <p className={styles.lede}>{t("charge.intro")}</p>
            </header>
            <div data-reveal>
              <VoltageCharge />
            </div>
          </section>

          <section
            id="interest"
            className={`${styles.section} ${styles.panelSection}`}
            aria-labelledby="voltage-interest-title"
          >
            <div className={styles.interest} data-reveal>
              <header>
                <p className={styles.hud}>04 · {t("interest.label")}</p>
                <h2 id="voltage-interest-title" className={styles.h2}>
                  {t("interest.title")}
                </h2>
                <p className={styles.lede}>{t("interest.intro")}</p>
              </header>
              <VoltageInterestForm />
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerMark} aria-hidden="true">
            VOLTAGE
          </p>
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
