import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TechnicalLabel } from "@/components/ui/technical-label";
import { profile } from "@/content/profile";
import { Link } from "@/i18n/navigation";
import { EngineeringCore } from "./engineering-core";
import { EngineeringCoreFallback } from "./engineering-core-fallback";

export async function HeroSection() {
  const t = await getTranslations("Home");
  const year = new Date().getFullYear();

  return (
    <section
      id="intro"
      aria-labelledby="intro-title"
      data-hero
      className="pt-10 pb-8 lg:flex lg:min-h-[calc(100svh-var(--header-height))] lg:items-center lg:py-14"
    >
      <Container className="grid items-center gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(15rem,0.82fr)] lg:grid-rows-[auto_auto]">
        <div className="max-w-[48rem] lg:self-end">
          <p className="font-mono text-label text-muted uppercase">
            01 / {t("chapter")}
          </p>
          <Eyebrow className="mt-6">{t("eyebrow")}</Eyebrow>
          <h1
            id="intro-title"
            className="mt-3 font-display text-display-xl text-balance"
          >
            {profile.name}
          </h1>
          <p
            data-hero-headline
            className="mt-4 font-display text-hero lg:mt-6 lg:text-hero-wide lg:text-secondary"
          >
            <span className="hero-line block">{t("headlineLead")}</span>
            <span className="hero-line mt-1 block">{t("headlineTail")}</span>
          </p>
          <p className="mt-5 max-w-[38rem] text-body-l text-secondary">
            {t("summary")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink data-magnetic="" href="/#work">
              {t("exploreWork")}
            </ButtonLink>
            <ButtonLink data-magnetic="" href="/contact" variant="secondary">
              {t("letsTalk")}
            </ButtonLink>
          </div>
        </div>
        <div className="flex justify-center sm:justify-end lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-center">
          <EngineeringCore
            fallback={<EngineeringCoreFallback />}
            pauseLabel={t("pauseMotion")}
            resumeLabel={t("resumeMotion")}
            className="w-[min(100%,21rem)] sm:w-80 lg:w-full lg:max-w-[38rem]"
          />
        </div>
        <div className="lg:self-start">
          <div className="flex flex-wrap gap-x-5 gap-y-2 lg:mt-2">
            <TechnicalLabel>{t("location")}</TechnicalLabel>
            <TechnicalLabel>{t("concept")}</TechnicalLabel>
            <TechnicalLabel>{year}</TechnicalLabel>
          </div>
          <Link
            href="/#impact"
            className="mt-8 inline-flex items-center gap-3 font-mono text-label text-muted uppercase"
          >
            {t("scroll")}
            <span className="scroll-cue" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
