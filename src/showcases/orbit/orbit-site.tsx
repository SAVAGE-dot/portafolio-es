import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import { OrbitFeatureArt, OrbitMark } from "./orbit-art";
import { OrbitContactForm } from "./orbit-contact";
import { orbitFaq, orbitFeatures } from "./orbit-content";
import { orbitDisplay, orbitText } from "./orbit-fonts";
import { OrbitNav } from "./orbit-nav";
import { OrbitPalette } from "./orbit-palette";
import { OrbitPricing } from "./orbit-pricing";
import { OrbitSpotlight } from "./orbit-spotlight";
import { OrbitWorkspace } from "./orbit-workspace";
import styles from "./orbit.module.css";

type OrbitSiteProps = { locale: AppLocale };

export async function OrbitSite({ locale }: OrbitSiteProps) {
  const t = await getTranslations("Orbit");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/orbit`;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Orbit: messages.Orbit }}
    >
      <div
        className={`${styles.root} ${orbitDisplay.variable} ${orbitText.variable}`}
        data-brand="orbit"
      >
        <a className={styles.skip} href="#content">
          {t("skip")}
        </a>
        <aside className={styles.strip}>
          <p>{t("demo.label")}</p>
          <a href={portfolioHref}>{t("demo.back")}</a>
        </aside>

        <div className={styles.headerSlot}>
          <header className={styles.header}>
            <a href="#top" className={styles.logo} aria-label={t("nav.home")}>
              <OrbitMark className={styles.mark} />
              <span>ORBIT</span>
            </a>
            <OrbitNav />
            <OrbitPalette />
            <nav aria-label={t("nav.language")} className={styles.lang}>
              {routing.locales.map((entry) => (
                <a
                  key={entry}
                  href={`/${entry}/showcase/orbit`}
                  hrefLang={entry}
                  lang={entry}
                  aria-current={entry === locale ? "true" : undefined}
                >
                  {entry.toUpperCase()}
                </a>
              ))}
            </nav>
          </header>
        </div>

        <main id="content">
          <section
            id="top"
            className={styles.hero}
            aria-labelledby="orbit-title"
          >
            <div className={styles.heroCopy}>
              <p className={styles.pill}>{t("hero.kicker")}</p>
              <h1 id="orbit-title" className={styles.heroTitle}>
                {t.rich("hero.title", { em: (chunks) => <em>{chunks}</em> })}
              </h1>
              <p className={styles.heroLede}>{t("hero.lede")}</p>
              <div className={styles.actions}>
                <a className={styles.button} href="#pricing">
                  {t("hero.ctaPricing")}
                </a>
                <a className={styles.buttonGhost} href="#features">
                  {t("hero.ctaFeatures")}
                </a>
              </div>
            </div>
            <OrbitWorkspace />
          </section>

          <section
            id="features"
            className={styles.section}
            aria-labelledby="orbit-features-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.pill}>{t("features.label")}</p>
              <h2 id="orbit-features-title" className={styles.h2}>
                {t("features.title")}
              </h2>
              <p className={styles.lede}>{t("features.intro")}</p>
            </header>
            <div data-reveal>
              <OrbitSpotlight>
                {orbitFeatures.map((id) => (
                  <article
                    key={id}
                    className={`${styles.tile} ${styles.feature}`}
                    data-tile
                    data-feature={id}
                  >
                    <OrbitFeatureArt id={id} className={styles.featureArt} />
                    <h3 className={styles.tileTitle}>
                      {t(`features.items.${id}.title`)}
                    </h3>
                    <p>{t(`features.items.${id}.body`)}</p>
                  </article>
                ))}
              </OrbitSpotlight>
            </div>
          </section>

          <section
            id="pricing"
            className={`${styles.section} ${styles.tinted}`}
            aria-labelledby="orbit-pricing-title"
          >
            <header className={styles.sectionHead} data-reveal>
              <p className={styles.pill}>{t("pricing.label")}</p>
              <h2 id="orbit-pricing-title" className={styles.h2}>
                {t("pricing.title")}
              </h2>
              <p className={styles.lede}>{t("pricing.intro")}</p>
            </header>
            <div data-reveal>
              <OrbitPricing />
            </div>
          </section>

          <section
            id="faq"
            className={styles.section}
            aria-labelledby="orbit-faq-title"
          >
            <div className={styles.faqLayout}>
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.pill}>{t("faq.label")}</p>
                <h2 id="orbit-faq-title" className={styles.h2}>
                  {t("faq.title")}
                </h2>
              </header>
              <div className={styles.faq} data-reveal>
                {orbitFaq.map((id) => (
                  <details key={id} name="orbit-faq" data-faq={id}>
                    <summary>{t(`faq.items.${id}.question`)}</summary>
                    <p>{t(`faq.items.${id}.answer`)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section
            id="contact"
            className={`${styles.section} ${styles.tinted}`}
            aria-labelledby="orbit-contact-title"
          >
            <div className={styles.contactLayout} data-reveal>
              <header>
                <p className={styles.pill}>{t("contact.label")}</p>
                <h2 id="orbit-contact-title" className={styles.h2}>
                  {t("contact.title")}
                </h2>
                <p className={styles.lede}>{t("contact.intro")}</p>
              </header>
              <OrbitContactForm />
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerLogo}>
            <OrbitMark className={styles.mark} /> ORBIT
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
