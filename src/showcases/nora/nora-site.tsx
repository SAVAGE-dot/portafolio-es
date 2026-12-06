import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { NoraHeroArt } from "./nora-art";
import { noraSans, noraSerif } from "./nora-fonts";
import { NoraIngredients } from "./nora-ingredients";
import { NoraLab } from "./nora-lab";
import { NoraNav } from "./nora-nav";
import styles from "./nora.module.css";

type NoraSiteProps = { locale: AppLocale };

export async function NoraSite({ locale }: NoraSiteProps) {
  const t = await getTranslations("Nora");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/nora`;

  return (
    <NextIntlClientProvider locale={locale} messages={{ Nora: messages.Nora }}>
      <div
        className={`${styles.root} ${noraSans.variable} ${noraSerif.variable}`}
        data-brand="nora"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <header className={styles.header}>
          <NoraNav />
          <a href="#top" className={styles.wordmark} aria-label={t("nav.home")}>
            NŌRA
          </a>
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/nora`}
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
            aria-labelledby="nora-title"
          >
            <p className={styles.label}>{t("hero.kicker")}</p>
            <h1 id="nora-title" className={styles.heroTitle}>
              {t.rich("hero.title", { em: (chunks) => <em>{chunks}</em> })}
            </h1>
            <p className={styles.heroLede}>{t("hero.lede")}</p>
            <div className={styles.actions}>
              <a className={styles.button} href="#ritual">
                {t("hero.ctaRitual")}
              </a>
              <a className={styles.buttonGhost} href="#shelf">
                {t("hero.ctaShelf")}
              </a>
            </div>
            <figure className={styles.heroFigure}>
              <NoraHeroArt className={styles.heroArt} />
              <figcaption>{t("hero.caption")}</figcaption>
            </figure>
          </section>

          <section
            className={styles.statement}
            aria-labelledby="nora-statement"
          >
            <p className={styles.label}>{t("statement.label")}</p>
            <p id="nora-statement" className={styles.statementText}>
              {t("statement.text")}
            </p>
          </section>

          <NoraLab>
            <section
              id="ingredients"
              className={`${styles.section} ${styles.tinted}`}
              aria-labelledby="nora-ingredients-title"
            >
              <div className={styles.wide}>
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.label}>03 · {t("ingredients.label")}</p>
                  <h2 id="nora-ingredients-title" className={styles.h2}>
                    {t("ingredients.title")}
                  </h2>
                  <p className={styles.lede}>{t("ingredients.intro")}</p>
                </header>
                <div data-reveal>
                  <NoraIngredients />
                </div>
              </div>
            </section>
          </NoraLab>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerMark} aria-hidden="true">
            NŌRA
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
