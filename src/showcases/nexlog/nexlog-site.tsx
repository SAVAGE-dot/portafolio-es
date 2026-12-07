import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import Image from "next/image";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import {
  nexlogLicenseUrl,
  nexlogPhoto,
  nexlogPhotos,
  nexlogServiceCards,
  nexlogServicePhotos,
} from "./nexlog-content";
import { nexlogDisplay, nexlogMono, nexlogText } from "./nexlog-fonts";
import { NexlogNav } from "./nexlog-nav";
import { NexlogQuote } from "./nexlog-quote";
import { NexlogRoutes } from "./nexlog-routes";
import { NexlogProvider } from "./nexlog-state";
import { NexlogTracking } from "./nexlog-tracking";
import styles from "./nexlog.module.css";

type NexlogSiteProps = { locale: AppLocale };

export async function NexlogSite({ locale }: NexlogSiteProps) {
  const t = await getTranslations("Nexlog");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/nexlog`;
  const port = nexlogPhoto("port");
  const aerial = nexlogPhoto("aerial");
  const pattern = nexlogPhoto("pattern");

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Nexlog: messages.Nexlog }}
    >
      <div
        className={`${styles.root} ${nexlogDisplay.variable} ${nexlogText.variable} ${nexlogMono.variable}`}
        data-brand="nexlog"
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
            NEXLOG
          </a>
          <NexlogNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/nexlog`}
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
            aria-labelledby="nexlog-title"
          >
            <Image
              src={port.src}
              alt={t("photos.port.alt")}
              fill
              priority
              sizes="100vw"
              className={styles.heroPhoto}
            />
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>{t("hero.kicker")}</p>
              <h1 id="nexlog-title" className={styles.heroTitle}>
                {t.rich("hero.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <p className={styles.actions}>
                <a className={styles.button} href="#track">
                  {t("hero.ctaTrack")}
                </a>
                <a className={styles.buttonGhost} href="#quote">
                  {t("hero.ctaQuote")}
                </a>
              </p>
              <ul className={styles.chips}>
                <li>{t("hero.chips.hubs")}</li>
                <li>{t("hero.chips.services")}</li>
                <li>{t("hero.chips.sample")}</li>
              </ul>
            </div>
            <div className={styles.hazard} aria-hidden="true" />
          </section>

          <NexlogProvider>
            <section
              id="track"
              className={`${styles.section} ${styles.steel}`}
              aria-labelledby="nexlog-track-title"
            >
              <div className={styles.inner}>
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.label}>{t("track.label")}</p>
                  <h2 id="nexlog-track-title" className={styles.h2}>
                    {t("track.title")}
                  </h2>
                  <p className={styles.lede}>{t("track.intro")}</p>
                </header>
                <div data-reveal>
                  <NexlogTracking />
                </div>
              </div>
            </section>

            <section
              id="network"
              className={`${styles.section} ${styles.concrete}`}
              aria-labelledby="nexlog-network-title"
            >
              <Image
                src={aerial.src}
                alt=""
                fill
                sizes="100vw"
                className={styles.sectionPhoto}
                aria-hidden="true"
              />
              <div className={styles.inner}>
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.label}>{t("network.label")}</p>
                  <h2 id="nexlog-network-title" className={styles.h2}>
                    {t("network.title")}
                  </h2>
                  <p className={styles.lede}>{t("network.intro")}</p>
                </header>
                <div data-reveal>
                  <NexlogRoutes />
                </div>
              </div>
            </section>

            <section
              id="quote"
              className={styles.section}
              aria-labelledby="nexlog-quote-title"
            >
              <div className={`${styles.inner} ${styles.quoteLayout}`}>
                <figure className={styles.quoteBand} aria-hidden="true">
                  <Image
                    src={pattern.src}
                    alt=""
                    width={pattern.width}
                    height={pattern.height}
                    sizes="(min-width: 960px) 22vw, 100vw"
                  />
                </figure>
                <div>
                  <header className={styles.sectionHead} data-reveal>
                    <p className={styles.label}>{t("quote.label")}</p>
                    <h2 id="nexlog-quote-title" className={styles.h2}>
                      {t("quote.title")}
                    </h2>
                    <p className={styles.lede}>{t("quote.intro")}</p>
                  </header>
                  <div data-reveal>
                    <NexlogQuote />
                  </div>
                </div>
              </div>
            </section>
          </NexlogProvider>

          <section
            id="services"
            className={`${styles.section} ${styles.steel}`}
            aria-labelledby="nexlog-services-title"
          >
            <div className={styles.inner}>
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.label}>{t("services.label")}</p>
                <h2 id="nexlog-services-title" className={styles.h2}>
                  {t("services.title")}
                </h2>
                <p className={styles.lede}>{t("services.intro")}</p>
              </header>
            </div>
            {/* Scrolls horizontally on small screens, so it must take focus. */}
            <ul
              className={styles.serviceRail}
              tabIndex={0}
              aria-labelledby="nexlog-services-title"
              data-reveal
            >
              {nexlogServiceCards.map((id, index) => {
                const photo = nexlogPhoto(nexlogServicePhotos[id]);
                return (
                  <li key={id}>
                    <Image
                      src={photo.src}
                      alt={t(`photos.${photo.id}.alt`)}
                      width={photo.width}
                      height={photo.height}
                      sizes="(min-width: 960px) 32vw, 80vw"
                    />
                    <div>
                      <span aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{t(`services.items.${id}.title`)}</h3>
                      <p>{t(`services.items.${id}.body`)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section
            id="credits"
            className={styles.section}
            aria-labelledby="nexlog-credits-title"
          >
            <div className={styles.inner}>
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.label}>{t("credits.label")}</p>
                <h2 id="nexlog-credits-title" className={styles.h2}>
                  {t("credits.title")}
                </h2>
                <p className={styles.lede}>
                  {t.rich("credits.intro", {
                    license: (chunks) => (
                      <a
                        href={nexlogLicenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {chunks}
                      </a>
                    ),
                  })}
                </p>
              </header>
              <ol className={styles.credits} data-reveal>
                {nexlogPhotos.map((photo) => (
                  <li key={photo.id}>
                    <span className={styles.creditTitle}>
                      {t(`photos.${photo.id}.title`)}
                    </span>
                    <span>{photo.credit}</span>
                    <span>
                      <a
                        href={photo.page}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("credits.source")}
                      </a>{" "}
                      · CC0 1.0
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>NEXLOG</p>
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
