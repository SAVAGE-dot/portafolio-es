import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { SectionIndex } from "@/components/ui/section-index";

export async function ContactCta() {
  const t = await getTranslations("ContactCta");

  return (
    <section
      id="contact"
      data-chapter="contact"
      aria-labelledby="contact-cta-title"
      className="py-[var(--section-space)]"
    >
      <Container className="grid gap-8 border-t border-border pt-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-end lg:pt-16">
        <div>
          <SectionIndex value={`08 / ${t("chapter")}`} />
          <h2
            id="contact-cta-title"
            data-chapter-heading
            className="mt-3 max-w-[14ch] font-display text-display-l text-balance"
          >
            {t("headline")}
          </h2>
        </div>
        <div
          data-contact-action
          className="flex max-w-md flex-col items-start gap-6"
        >
          <p className="text-body-l text-secondary">{t("body")}</p>
          <ButtonLink data-magnetic="" href="/contact">
            {t("action")}
          </ButtonLink>
        </div>
        <ClosingBase />
      </Container>
    </section>
  );
}

/** Converging floor lines that close the page composition. */
function ClosingBase() {
  const lines = [
    "M0 72 H1200",
    "M600 8 L0 72",
    "M600 8 L300 72",
    "M600 8 L900 72",
    "M600 8 L1200 72",
  ];

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 80"
      preserveAspectRatio="none"
      fill="none"
      className="contact-frame pointer-events-none h-14 w-full text-muted sm:h-20 lg:col-span-2"
    >
      {lines.map((d) => (
        <path
          key={d}
          d={d}
          data-contact-line
          pathLength={1}
          strokeDasharray="1 1"
          stroke="currentColor"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
