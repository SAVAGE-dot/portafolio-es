import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import Image from "next/image";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import {
  monographLicenseUrl,
  monographPhotos,
  monographSeries,
  photoById,
  photosOfSeries,
} from "./monograph-content";
import { monographDisplay, monographText } from "./monograph-fonts";
import { MonographGallery } from "./monograph-gallery";
import { MonographNav } from "./monograph-nav";
import styles from "./monograph.module.css";

type MonographSiteProps = { locale: AppLocale };

export async function MonographSite({ locale }: MonographSiteProps) {
  const t = await getTranslations("Monograph");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/monograph`;
  const ridge = photoById("ridge");
  const dunes = photoById("dunes");

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Monograph: messages.Monograph }}
    >
      <div
        className={`${styles.root} ${monographDisplay.variable} ${monographText.variable}`}
        data-brand="monograph"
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
            MONOGRAPH
          </a>
          <MonographNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/monograph`}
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
            aria-labelledby="monograph-title"
          >
            <p className={styles.masthead} aria-hidden="true">
              MONOGRAPH
            </p>
            <figure className={styles.heroMain}>
              <Image
                src={ridge.src}
                alt={t("photos.ridge.alt")}
                width={ridge.width}
                height={ridge.height}
                sizes="(min-width: 960px) 62vw, 100vw"
                priority
              />
            </figure>
            <figure className={styles.heroSide}>
              <Image
                src={dunes.src}
                alt={t("photos.dunes.alt")}
                width={dunes.width}
                height={dunes.height}
                sizes="(min-width: 960px) 26vw, 60vw"
                priority
              />
            </figure>
            <div className={styles.heroText}>
              <p className={styles.issue}>{t("hero.issue")}</p>
              <h1 id="monograph-title" className={styles.heroTitle}>
                {t.rich("hero.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <p className={styles.actions}>
                <a className={styles.button} href="#series">
                  {t("hero.ctaSeries")}
                </a>
                <a className={styles.link} href="#gallery">
                  {t("hero.ctaGallery")}
                </a>
              </p>
            </div>
          </section>

          <section
            id="series"
            className={styles.section}
            aria-labelledby="monograph-series-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.label}>{t("series.label")}</p>
              <h2 id="monograph-series-title" className={styles.h2}>
                {t("series.title")}
              </h2>
            </header>

            {monographSeries.map((series, index) => (
              <article
                key={series}
                className={styles.spread}
                data-series={series}
                aria-labelledby={`monograph-${series}-title`}
              >
                <div className={styles.spreadText} data-reveal>
                  <p className={styles.chapter}>
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 id={`monograph-${series}-title`}>
                    {t(`series.${series}.name`)}
                  </h3>
                  <p className={styles.spreadKicker}>
                    {t(`series.${series}.kicker`)}
                  </p>
                  <p>{t(`series.${series}.body`)}</p>
                </div>
                {photosOfSeries(series).map((photo, slot) => (
                  <figure
                    key={photo.id}
                    className={styles.plate}
                    data-slot={slot + 1}
                    data-reveal
                  >
                    <Image
                      src={photo.src}
                      alt={t(`photos.${photo.id}.alt`)}
                      width={photo.width}
                      height={photo.height}
                      sizes="(min-width: 960px) 60vw, 100vw"
                    />
                    <figcaption>{t(`photos.${photo.id}.title`)}</figcaption>
                  </figure>
                ))}
              </article>
            ))}
          </section>

          <section
            id="gallery"
            className={`${styles.section} ${styles.dark}`}
            aria-labelledby="monograph-gallery-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.label}>{t("gallery.label")}</p>
              <h2 id="monograph-gallery-title" className={styles.h2}>
                {t("gallery.title")}
              </h2>
              <p className={styles.lede}>{t("gallery.intro")}</p>
            </header>
            <MonographGallery />
          </section>

          <section
            id="credits"
            className={styles.section}
            aria-labelledby="monograph-credits-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.label}>{t("credits.label")}</p>
              <h2 id="monograph-credits-title" className={styles.h2}>
                {t("credits.title")}
              </h2>
              <p className={styles.lede}>
                {t.rich("credits.intro", {
                  license: (chunks) => (
                    <a
                      href={monographLicenseUrl}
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
              {monographPhotos.map((photo) => (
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
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>MONOGRAPH</p>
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
