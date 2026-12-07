import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { ShowcaseReveal } from "../shared/reveal";
import {
  pulseArtists,
  pulseManifesto,
  pulseMarquee,
  pulseTiers,
  type PulseArtist,
  type PulseTier,
} from "./pulse-content";
import { pulseDisplay, pulseText } from "./pulse-fonts";
import { PulseNav } from "./pulse-nav";
import { PulseSchedule } from "./pulse-schedule";
import { PulseProvider } from "./pulse-state";
import { PulseTickets } from "./pulse-tickets";
import { PulseWord } from "./pulse-word";
import styles from "./pulse.module.css";

type PulseSiteProps = { locale: AppLocale };

const posterListClass: Record<PulseTier, string> = {
  headliner: styles.headliners,
  second: styles.seconds,
  small: styles.smalls,
};

export async function PulseSite({ locale }: PulseSiteProps) {
  const t = await getTranslations("Pulse");
  const messages = await getMessages();
  const portfolioHref = `/${locale}/experiences/pulse`;

  const meta = (artist: PulseArtist) =>
    t("lineup.meta", {
      day: artist.day,
      stage: t(`schedule.stages.${artist.stage}`),
      genre: t(`schedule.genres.${artist.genre}`),
    });

  const marquee = pulseMarquee.map((id) => t(`marquee.${id}`));

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ Pulse: messages.Pulse }}
    >
      <div
        className={`${styles.root} ${pulseDisplay.variable} ${pulseText.variable}`}
        data-brand="pulse"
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
            PULSE
          </a>
          <PulseNav />
          <nav aria-label={t("nav.language")} className={styles.lang}>
            {routing.locales.map((entry) => (
              <a
                key={entry}
                href={`/${entry}/showcase/pulse`}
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
            aria-labelledby="pulse-title"
          >
            <p className={styles.kicker}>{t("hero.kicker")}</p>
            <PulseWord word="PULSE" />
            <div className={styles.heroRow}>
              <h1 id="pulse-title" className={styles.heroTitle}>
                {t.rich("hero.title", {
                  em: (chunks) => <em>{chunks}</em>,
                })}
              </h1>
              <div className={styles.heroSide}>
                <p>{t("hero.lede")}</p>
                <p className={styles.actions}>
                  <a className={styles.button} href="#schedule">
                    {t("hero.ctaSchedule")}
                  </a>
                  <a className={styles.buttonAlt} href="#tickets">
                    {t("hero.ctaTickets")}
                  </a>
                </p>
              </div>
            </div>
            <svg
              className={styles.badge}
              viewBox="0 0 160 160"
              role="presentation"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <path
                  id="pulse-badge-path"
                  d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1-120 0"
                />
              </defs>
              <circle cx="80" cy="80" r="76" className={styles.badgeDisc} />
              <text className={styles.badgeText}>
                <textPath href="#pulse-badge-path">{t("hero.badge")}</textPath>
              </text>
              <path
                d="M52 82h16l9-26 14 52 11-34 7 8h14"
                className={styles.badgeBeat}
              />
            </svg>
          </section>

          <div className={styles.marquee} aria-hidden="true">
            {[0, 1].map((copy) => (
              <ul key={copy}>
                {marquee.map((text, index) => (
                  <li key={`${copy}-${index}`}>{text}</li>
                ))}
                {marquee.map((text, index) => (
                  <li key={`${copy}-b-${index}`}>{text}</li>
                ))}
              </ul>
            ))}
          </div>

          <section
            id="lineup"
            className={`${styles.section} ${styles.white}`}
            aria-labelledby="pulse-lineup-title"
          >
            <div className={styles.inner}>
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.label}>{t("lineup.label")}</p>
                <h2 id="pulse-lineup-title" className={styles.h2}>
                  {t("lineup.title")}
                </h2>
                <p className={styles.lede}>{t("lineup.intro")}</p>
              </header>
              <div className={styles.poster} data-reveal>
                {pulseTiers.map((tier) => (
                  <ul key={tier} className={posterListClass[tier]}>
                    {pulseArtists
                      .filter((artist) => artist.tier === tier)
                      .map((artist) => (
                        <li key={artist.id}>
                          <span className={styles.artist}>{artist.name}</span>
                          <small>{meta(artist)}</small>
                        </li>
                      ))}
                  </ul>
                ))}
              </div>
            </div>
          </section>

          <PulseProvider>
            <section
              id="schedule"
              className={`${styles.section} ${styles.black}`}
              aria-labelledby="pulse-schedule-title"
            >
              <div className={styles.inner}>
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.label}>{t("schedule.label")}</p>
                  <h2 id="pulse-schedule-title" className={styles.h2}>
                    {t("schedule.title")}
                  </h2>
                  <p className={styles.lede}>{t("schedule.intro")}</p>
                </header>
                <div data-reveal>
                  <PulseSchedule />
                </div>
              </div>
            </section>

            <section
              id="tickets"
              className={`${styles.section} ${styles.blue}`}
              aria-labelledby="pulse-tickets-title"
            >
              <div className={styles.inner}>
                <header className={styles.sectionHead} data-reveal>
                  <p className={styles.label}>{t("tickets.label")}</p>
                  <h2 id="pulse-tickets-title" className={styles.h2}>
                    {t("tickets.title")}
                  </h2>
                  <p className={styles.lede}>{t("tickets.intro")}</p>
                </header>
                <div data-reveal>
                  <PulseTickets />
                </div>
              </div>
            </section>
          </PulseProvider>

          <section
            id="manifesto"
            className={`${styles.section} ${styles.pink}`}
            aria-labelledby="pulse-manifesto-title"
          >
            <div className={styles.inner}>
              <header className={styles.sectionHead} data-reveal>
                <p className={styles.label}>{t("manifesto.label")}</p>
                <h2 id="pulse-manifesto-title" className={styles.h2}>
                  {t("manifesto.title")}
                </h2>
              </header>
              <ol className={styles.manifesto}>
                {pulseManifesto.map((id, index) => (
                  <li key={id} data-reveal>
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{t(`manifesto.items.${id}.title`)}</h3>
                    <p>{t(`manifesto.items.${id}.body`)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p className={styles.footerWord} aria-hidden="true">
            PULSE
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
