import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionIndex } from "@/components/ui/section-index";
import { getExperience } from "@/content/experience";
import { impactMetrics, type ImpactMetricId } from "@/content/impact";
import { projects } from "@/content/projects";
import { Link } from "@/i18n/navigation";

function metricCopy(
  t: Awaited<ReturnType<typeof getTranslations<"Impact">>>,
  id: ImpactMetricId,
) {
  switch (id) {
    case "critical-records":
      return {
        label: t("critical-records.label"),
        context: t("critical-records.context"),
      };
    case "processing-speed":
      return {
        label: t("processing-speed.label"),
        context: t("processing-speed.context"),
      };
    case "concurrent-users":
      return {
        label: t("concurrent-users.label"),
        context: t("concurrent-users.context"),
      };
    case "monthly-transactions":
      return {
        label: t("monthly-transactions.label"),
        context: t("monthly-transactions.context"),
      };
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

const metricLayout: Record<ImpactMetricId, string> = {
  "critical-records": "md:col-span-4",
  "processing-speed": "md:col-span-2",
  "concurrent-users": "md:col-span-3",
  "monthly-transactions": "md:col-span-3",
};

export async function ImpactSection() {
  const t = await getTranslations("Impact");

  return (
    <Section id="impact">
      <Container>
        <SectionIndex value={`02 / ${t("chapter")}`} />
        <SectionHeading id="impact-title">{t("title")}</SectionHeading>
        <p
          data-chapter-intro
          className="mt-5 max-w-[46rem] text-body-l text-secondary"
        >
          {t("intro")}
        </p>
        <ul className="mt-12 grid gap-4 md:grid-cols-6">
          {impactMetrics.map((metric) => {
            const copy = metricCopy(t, metric.id);
            const entry = getExperience(metric.experienceId);
            const linked = projects.find(
              (project) =>
                project.publication === "case-study" &&
                project.metricIds.some((id) => id === metric.id),
            );
            const featured = metric.id === "critical-records";
            const body = (
              <>
                {featured ? <ImpactField /> : null}
                <p
                  data-metric-value
                  className={`font-display ${featured ? "text-display-l" : "text-heading-1"}`}
                >
                  {metric.value}
                </p>
                <h3 className="mt-4 max-w-[18ch] font-display text-heading-3">
                  {copy.label}
                </h3>
                <p className="mt-6 font-mono text-caption text-muted uppercase">
                  {entry.organization}
                </p>
                <p className="mt-2 max-w-[28ch] text-body-sm text-secondary">
                  {copy.context}
                </p>
              </>
            );

            return (
              <li
                key={metric.id}
                data-impact-card
                className={`impact-card relative overflow-hidden border border-border bg-background ${metricLayout[metric.id]}`}
              >
                {linked ? (
                  <Link
                    href={`/projects/${linked.slug}`}
                    className="block h-full p-6 motion-safe:transition hover:bg-surface sm:p-7"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="p-6 sm:p-7">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}

function ImpactField() {
  return (
    <svg
      aria-hidden="true"
      data-impact-field
      viewBox="0 0 220 160"
      className="pointer-events-none absolute right-0 bottom-0 h-32 w-44 text-foreground opacity-25"
      fill="none"
    >
      <circle cx="168" cy="92" r="58" stroke="currentColor" strokeWidth="1" />
      <circle cx="168" cy="92" r="36" stroke="currentColor" strokeWidth="1" />
      <circle cx="168" cy="92" r="14" stroke="currentColor" strokeWidth="1" />
      <path
        d="M168 34 V18 M226 92 H210 M168 150 V134 M110 92 H126"
        stroke="currentColor"
      />
    </svg>
  );
}
