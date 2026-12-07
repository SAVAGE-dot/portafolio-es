import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import Image from "next/image";
import { routing, type AppLocale } from "@/i18n/routing";
import { cc0Url } from "../shared/photo-credits";
import { ShowcaseReveal } from "../shared/reveal";
import { OrigenBadge, OrigenCup } from "./origen-art";
import { OrigenBuilder } from "./origen-builder";
import {
  origenHours,
  origenPhotoIds,
  origenPhotos,
  origenRules,
  origenTicker,
} from "./origen-content";
import { origenDisplay, origenText } from "./origen-fonts";
import { OrigenMenu } from "./origen-menu";
import { OrigenNav } from "./origen-nav";
import { OrigenOrderProvider, OrigenSlip } from "./origen-order";
import { OrigenVisitForm } from "./origen-visit";
import styles from "./origen.module.css";

type OrigenSiteProps = { locale: AppLocale };

export async function OrigenSite({ locale }: OrigenSiteProps) {
  const t = await getTranslations("Origen");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/origen`;
  const tickerWords = origenTicker.map((id) => t(`ticker.${id}`));

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Origen: messages.Origen }}
    >
      <div
        className={`${styles.root} ${origenDisplay.variable} ${origenText.variable}`}
        data-brand="origen"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>
        <div className={styles.awning} aria-hidden="true" />

        <OrigenOrderProvider>
          <header className={styles.header}>
            <a href="#top" className={styles.logo} aria-label={t("nav.home")}>
              ORIGEN
            </a>
            <OrigenNav />
            <nav aria-label={t("nav.language")} className={styles.lang}>
              {routing.locales.map((entry) => (
                <a
                  key={entry}
                  href={`/${entry}/showcase/origen`}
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
              aria-labelledby="origen-title"
            >
              <div className={styles.heroCopy}>
                <p className={styles.kicker}>{t("hero.kicker")}</p>
                <h1 id="origen-title" className={styles.heroTitle}>
                  {t.rich("hero.title", { em: (chunks) => <em>{chunks}</em> })}
                </h1>
                <p className={styles.heroLede}>{t("hero.lede")}</p>
                <div className={styles.actions}>
                  <a className={styles.button} href="#menu">
                    {t("hero.ctaMenu")}
                  </a>
                  <a className={styles.buttonGhost} href="#builder">
                    {t("hero.ctaBuilder")}
                  </a>
                </div>
              </div>
              <div className={styles.heroStage}>
                <div className={styles.sun} aria-hidden="true" />
                <OrigenCup className={styles.heroCup} />
                <OrigenBadge
                  className={styles.heroBadge}
                  words={t("hero.badge")}
                />
              </div>
            </section>

            <div className={styles.ticker} aria-hidden="true">
              <div>
                {[0, 1].map((copy) => (
                  <ul key={copy}>
                    {tickerWords.map((word) => (
                      <li key={word}>{word}</li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>

            <section
              id="menu"
              className={styles.section}
              aria-labelledby="origen-menu-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("menu.label")}</p>
                <h2 id="origen-menu-title" className={styles.h2}>
                  {t("menu.title")}
                </h2>
                <p className={styles.lede}>{t("menu.intro")}</p>
              </header>
              <div data-reveal>
                <OrigenMenu />
              </div>
            </section>

            <section
              id="builder"
              className={`${styles.section} ${styles.dark}`}
              aria-labelledby="origen-builder-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("builder.label")}</p>
                <h2 id="origen-builder-title" className={styles.h2}>
                  {t("builder.title")}
                </h2>
                <p className={styles.lede}>{t("builder.intro")}</p>
              </header>
              <div data-reveal>
                <OrigenBuilder />
              </div>
            </section>

            <section
              id="story"
              className={styles.section}
              aria-labelledby="origen-story-title"
            >
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.kicker}>{t("story.label")}</p>
                <h2 id="origen-story-title" className={styles.h2}>
                  {t("story.title")}
                </h2>
                <p className={styles.lede}>{t("story.intro")}</p>
              </header>
              <div className={styles.snaps} data-reveal>
                {origenPhotoIds.map((id) => (
                  <figure key={id} data-photo={id}>
                    <div className={styles.snapFrame}>
                      <Image
                        src={origenPhotos[id].src}
                        alt={t(`story.photos.${id}.alt`)}
                        fill
                        sizes="(min-width: 900px) 28vw, 80vw"
                      />
                    </div>
                    <figcaption>{t(`story.photos.${id}.caption`)}</figcaption>
                  </figure>
                ))}
              </div>
              <p className={styles.snapCredit}>
                {t.rich("story.photoCredit", {
                  license: (chunks) => (
                    <a href={cc0Url} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                })}{" "}
                {origenPhotoIds.map((id, index) => (
                  <span key={id}>
                    {index > 0 ? " · " : ""}
                    <a
                      href={origenPhotos[id].page}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {origenPhotos[id].credit}
                    </a>
                  </span>
                ))}
              </p>
              <ol className={styles.rules} data-reveal>
                {origenRules.map((id, index) => (
                  <li key={id} data-rule={id}>
                    <span className={styles.stamp} aria-hidden="true">
                      {index + 1}
                    </span>
                    <h3>{t(`story.rules.${id}.title`)}</h3>
                    <p>{t(`story.rules.${id}.body`)}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section
              id="visit"
              className={`${styles.section} ${styles.tinted}`}
              aria-labelledby="origen-visit-title"
            >
              <div className={styles.visitLayout} data-reveal>
                <div>
                  <p className={styles.kicker}>{t("visit.label")}</p>
                  <h2 id="origen-visit-title" className={styles.h2}>
                    {t("visit.title")}
                  </h2>
                  <p className={styles.lede}>{t("visit.intro")}</p>
                  <dl className={styles.hours}>
                    {origenHours.map((id) => (
                      <div key={id}>
                        <dt>{t(`visit.hours.${id}.day`)}</dt>
                        <dd>{t(`visit.hours.${id}.time`)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={styles.note}>{t("visit.hours.note")}</p>
                </div>
                <OrigenVisitForm />
              </div>
            </section>
          </main>

          <footer className={styles.footer}>
            <p className={styles.footerLogo}>ORIGEN</p>
            <p className={styles.footerNote}>{t("footer.note")}</p>
            <p>
              <a href={portfolioHref}>{t("footer.back")}</a>
            </p>
          </footer>
          <OrigenSlip />
        </OrigenOrderProvider>
        <ShowcaseReveal />
      </div>
    </NextIntlClientProvider>
  );
}
