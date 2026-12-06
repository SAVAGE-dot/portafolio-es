import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { ElevateHeroArt, ElevateSquiggle, ElevateStar } from "./elevate-art";
import { ElevateCatalog } from "./elevate-catalog";
import { elevateMarquee, elevateMethod } from "./elevate-content";
import { elevateDisplay, elevateText } from "./elevate-fonts";
import { ElevateJoinForm } from "./elevate-join";
import { ElevateNav } from "./elevate-nav";
import { ElevatePathProvider } from "./elevate-path";
import { ElevateProgress } from "./elevate-progress";
import styles from "./elevate.module.css";

type ElevateSiteProps = { locale: AppLocale };

export async function ElevateSite({ locale }: ElevateSiteProps) {
  const t = await getTranslations("Elevate");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/elevate`;
  const words = elevateMarquee.map((id) => t(`marquee.${id}`));

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Elevate: messages.Elevate }}
    >
      <div
        className={`${styles.root} ${elevateDisplay.variable} ${elevateText.variable}`}
        data-brand="elevate"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <div className={styles.layout}>
          <header className={styles.rail}>
            <a href="#top" className={styles.logo} aria-label={t("nav.home")}>
              <span className={styles.logoMark} aria-hidden="true">
                E
              </span>
              <span>ELEVATE</span>
            </a>
            <ElevateNav />
            <nav aria-label={t("nav.language")} className={styles.lang}>
              {routing.locales.map((entry) => (
                <a
                  key={entry}
                  href={`/${entry}/showcase/elevate`}
                  hrefLang={entry}
                  lang={entry}
                  aria-current={entry === locale ? "true" : undefined}
                >
                  {entry.toUpperCase()}
                </a>
              ))}
            </nav>
          </header>

          <div className={styles.content}>
            <main id="content">
              <section
                id="top"
                className={styles.hero}
                aria-labelledby="elevate-title"
              >
                <div className={styles.heroCopy}>
                  <p className={styles.sticker}>{t("hero.kicker")}</p>
                  <h1 id="elevate-title" className={styles.heroTitle}>
                    {t.rich("hero.title", {
                      em: (chunks) => <em>{chunks}</em>,
                    })}
                  </h1>
                  <ElevateSquiggle className={styles.squiggle} />
                  <p className={styles.heroLede}>{t("hero.lede")}</p>
                  <div className={styles.actions}>
                    <a className={styles.button} href="#catalog">
                      {t("hero.ctaCatalog")}
                    </a>
                    <a className={styles.buttonGhost} href="#path">
                      {t("hero.ctaPath")}
                    </a>
                  </div>
                  <ul className={styles.chips}>
                    <li>{t("hero.chips.areas")}</li>
                    <li>{t("hero.chips.courses")}</li>
                    <li>{t("hero.chips.saved")}</li>
                  </ul>
                </div>
                <div className={styles.collage}>
                  <ElevateHeroArt className={styles.collageArt} />
                  <ElevateStar className={styles.starA} fill="lime" />
                  <ElevateStar className={styles.starB} fill="coral" />
                </div>
              </section>

              <div className={styles.marquee} aria-hidden="true">
                <div>
                  {[0, 1].map((copy) => (
                    <ul key={copy}>
                      {words.map((word) => (
                        <li key={word}>{word}</li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>

              <ElevatePathProvider>
                <section
                  id="catalog"
                  className={styles.section}
                  aria-labelledby="elevate-catalog-title"
                >
                  <header className={styles.sectionHead} data-reveal>
                    <p className={styles.sticker}>{t("catalog.label")}</p>
                    <h2 id="elevate-catalog-title" className={styles.h2}>
                      {t("catalog.title")}
                    </h2>
                    <p className={styles.lede}>{t("catalog.intro")}</p>
                  </header>
                  <div data-reveal>
                    <ElevateCatalog />
                  </div>
                </section>

                <section
                  id="path"
                  className={`${styles.section} ${styles.ink}`}
                  aria-labelledby="elevate-path-title"
                >
                  <header className={styles.sectionHead} data-reveal>
                    <p className={styles.sticker}>{t("path.label")}</p>
                    <h2 id="elevate-path-title" className={styles.h2}>
                      {t("path.title")}
                    </h2>
                    <p className={styles.lede}>{t("path.intro")}</p>
                  </header>
                  <div data-reveal>
                    <ElevateProgress />
                  </div>
                </section>
              </ElevatePathProvider>

              <section
                id="method"
                className={styles.section}
                aria-labelledby="elevate-method-title"
              >
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.sticker}>{t("method.label")}</p>
                  <h2 id="elevate-method-title" className={styles.h2}>
                    {t("method.title")}
                  </h2>
                </header>
                <ol className={styles.method} data-reveal>
                  {elevateMethod.map((id, index) => (
                    <li key={id} data-method={id}>
                      <span className={styles.step} aria-hidden="true">
                        {index + 1}
                      </span>
                      <h3>{t(`method.items.${id}.title`)}</h3>
                      <p>{t(`method.items.${id}.body`)}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section
                id="join"
                className={`${styles.section} ${styles.lilac}`}
                aria-labelledby="elevate-join-title"
              >
                <div className={styles.joinLayout} data-reveal>
                  <div>
                    <p className={styles.sticker}>{t("join.label")}</p>
                    <h2 id="elevate-join-title" className={styles.h2}>
                      {t("join.title")}
                    </h2>
                    <p className={styles.lede}>{t("join.intro")}</p>
                  </div>
                  <ElevateJoinForm />
                </div>
              </section>
            </main>

            <footer className={styles.footer}>
              <p className={styles.footerLogo}>ELEVATE</p>
              <p className={styles.footerNote}>{t("footer.note")}</p>
              <p>
                <a href={portfolioHref}>{t("footer.back")}</a>
              </p>
            </footer>
          </div>
        </div>
        <ShowcaseReveal />
      </div>
    </NextIntlClientProvider>
  );
}
