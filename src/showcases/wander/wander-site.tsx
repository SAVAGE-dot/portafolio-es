import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { cc0Url } from "../shared/photo-credits";
import {
  wanderDestinations,
  wanderNotes,
  wanderPhotos,
  type WanderTime,
} from "./wander-content";
import { WanderPhoto } from "./wander-photo";
import { wanderDisplay, wanderText } from "./wander-fonts";
import { WanderNav } from "./wander-nav";
import { WanderPlanner } from "./wander-planner";
import { WanderStage } from "./wander-stage";
import { WanderTripProvider } from "./wander-trip";
import styles from "./wander.module.css";

type WanderSiteProps = { locale: AppLocale };

/** One frame of the film strip per destination, each at its own hour. */
const stripTimes: Record<(typeof wanderDestinations)[number], WanderTime> = {
  bruma: "dawn",
  ambar: "day",
  faro: "dusk",
  cima: "night",
};

export async function WanderSite({ locale }: WanderSiteProps) {
  const t = await getTranslations("Wander");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/wander`;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Wander: messages.Wander }}
    >
      <div
        className={`${styles.root} ${wanderDisplay.variable} ${wanderText.variable}`}
        data-brand="wander"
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
            WANDER
          </a>
          <WanderNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/wander`}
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
            data-time="dusk"
            aria-labelledby="wander-title"
          >
            <WanderPhoto
              id="bruma"
              className={styles.heroScene}
              priority
              sizes="100vw"
            />
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.bar} aria-hidden="true" />
            <div
              className={`${styles.bar} ${styles.barBottom}`}
              aria-hidden="true"
            />
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>{t("hero.kicker")}</p>
              <h1 id="wander-title" className={styles.heroTitle}>
                {t.rich("hero.title", { em: (chunks) => <em>{chunks}</em> })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <div className={styles.actions}>
                <a className={styles.button} href="#destinations">
                  {t("hero.ctaExplore")}
                </a>
                <a className={styles.buttonGhost} href="#planner">
                  {t("hero.ctaPlan")}
                </a>
              </div>
            </div>
            <a className={styles.cue} href="#destinations">
              <span>{t("hero.scroll")}</span>
              <i aria-hidden="true" />
            </a>
          </section>

          <WanderTripProvider>
            <section
              id="destinations"
              className={styles.section}
              aria-labelledby="wander-destinations-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("destinations.label")}</p>
                <h2 id="wander-destinations-title" className={styles.h2}>
                  {t("destinations.title")}
                </h2>
                <p className={styles.lede}>{t("destinations.intro")}</p>
              </header>
              <div data-reveal>
                <WanderStage />
              </div>
              <ul className={styles.film} data-reveal>
                {wanderDestinations.map((id) => (
                  <li key={id} data-time={stripTimes[id]} data-frame={id}>
                    <WanderPhoto
                      id={id}
                      className={styles.frameScene}
                      sizes="(min-width: 960px) 24vw, 50vw"
                    />
                    <div>
                      <h3>{t(`stage.items.${id}.name`)}</h3>
                      <p>{t(`stage.items.${id}.tagline`)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section
              id="planner"
              className={`${styles.section} ${styles.paper}`}
              aria-labelledby="wander-planner-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("planner.label")}</p>
                <h2 id="wander-planner-title" className={styles.h2}>
                  {t("planner.title")}
                </h2>
                <p className={styles.lede}>{t("planner.intro")}</p>
              </header>
              <div data-reveal>
                <WanderPlanner />
              </div>
            </section>
          </WanderTripProvider>

          <section
            id="notes"
            className={styles.section}
            aria-labelledby="wander-notes-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.kicker}>{t("notes.label")}</p>
              <h2 id="wander-notes-title" className={styles.h2}>
                {t("notes.title")}
              </h2>
            </header>
            <ol className={styles.notes} data-reveal>
              {wanderNotes.map((id, index) => (
                <li key={id}>
                  <span className={styles.numeral} aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{t(`notes.items.${id}.title`)}</h3>
                  <p>{t(`notes.items.${id}.body`)}</p>
                </li>
              ))}
            </ol>
            <div className={styles.credits} data-reveal>
              <h3>{t("credits.title")}</h3>
              <p>
                {t.rich("credits.intro", {
                  license: (chunks) => (
                    <a href={cc0Url} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                })}
              </p>
              <ul>
                {wanderDestinations.map((id) => (
                  <li key={id}>
                    {t(`stage.items.${id}.name`)}: {wanderPhotos[id].credit} ·{" "}
                    <a
                      href={wanderPhotos[id].page}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("credits.source")}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>WANDER</p>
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
