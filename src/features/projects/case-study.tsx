import { getLocale, getTranslations } from "next-intl/server";
import { TextLink } from "@/components/ui/text-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import {
  domainNumber,
  helpDeskDomains,
  helpDeskGroups,
  intranetDomains,
  intranetGroups,
} from "@/content/capabilities";
import { getExperience } from "@/content/experience";
import { impactMetrics, type ImpactMetricId } from "@/content/impact";
import {
  nextCaseStudy,
  type ProfessionalSlug,
  type ProjectEntry,
} from "@/content/projects";
import { formatMonth } from "@/lib/format-month";
import { Link } from "@/i18n/navigation";
import { CapabilityGroups, type CapabilityGroup } from "./capability-groups";
import {
  caseCategory,
  caseChallenge,
  caseSummary,
  caseTitle,
} from "./case-copy";
import { ProjectGallery } from "./project-gallery";
import { ProjectVisual } from "./visuals/project-visual";

type CaseStudyProps = {
  project: Extract<ProjectEntry, { publication: "case-study" }>;
};

function metricLabel(
  t: Awaited<ReturnType<typeof getTranslations<"Impact">>>,
  id: ImpactMetricId,
) {
  switch (id) {
    case "critical-records":
      return t("critical-records.label");
    case "processing-speed":
      return t("processing-speed.label");
    case "concurrent-users":
      return t("concurrent-users.label");
    case "monthly-transactions":
      return t("monthly-transactions.label");
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

function contributionGroups(
  experience: Awaited<ReturnType<typeof getTranslations<"Experience">>>,
  cases: Awaited<ReturnType<typeof getTranslations<"Cases">>>,
  project: CaseStudyProps["project"],
) {
  switch (project.slug) {
    case "enterprise-erp":
      return [
        {
          heading: undefined,
          items: [
            experience("castillo-de-chancay.lifecycle"),
            experience("castillo-de-chancay.supervision"),
            experience("castillo-de-chancay.erp"),
          ],
        },
      ];
    case "document-management":
      return [
        {
          heading: undefined,
          items: [
            experience("peval-group.documents"),
            experience("peval-group.records"),
            experience("peval-group.api"),
            experience("peval-group.sql"),
            experience("peval-group.queryTime"),
            experience("peval-group.solid"),
          ],
        },
      ];
    case "pos-billing":
      return [
        {
          heading: undefined,
          items: [
            experience("castillo-de-chancay.pos"),
            experience("castillo-de-chancay.inventory"),
          ],
        },
      ];
    case "legacy-modernization":
      return [
        {
          heading: cases("nodeGroup"),
          items: [
            experience("retail-consulting.nodeMigration"),
            experience("retail-consulting.processingSpeed"),
          ],
        },
        {
          heading: cases("javaGroup"),
          items: [
            experience("retail-consulting.javaRefactor"),
            experience("retail-consulting.apiLatency"),
            experience("retail-consulting.businessLogic"),
            experience("retail-consulting.stability"),
          ],
        },
      ];
    case "ecommerce-platforms":
      return [
        {
          heading: undefined,
          items: [
            experience("grupo-kong.ecommerce"),
            experience("grupo-kong.transactions"),
            experience("grupo-kong.payments"),
            experience("grupo-kong.conversion"),
            experience("grupo-kong.docker"),
            experience("grupo-kong.deployments"),
          ],
        },
      ];
    case "corporate-intranet":
      return [
        { heading: undefined, items: [experience("grupo-kong.intranet")] },
      ];
    case "enterprise-help-desk":
      return [
        { heading: undefined, items: [experience("grupo-kong.helpDesk")] },
      ];
    default: {
      const unhandled: never = project;
      return unhandled;
    }
  }
}

function capabilityGroups(
  cases: Awaited<ReturnType<typeof getTranslations<"Cases">>>,
  slug: ProfessionalSlug,
): readonly CapabilityGroup[] {
  switch (slug) {
    case "corporate-intranet":
      return intranetGroups.map((group) => ({
        id: group.id,
        title: cases(`corporate-intranet.groups.${group.id}`),
        items: group.domains.map((id) => ({
          id,
          label: cases(`corporate-intranet.domains.${id}`),
          number: domainNumber(intranetDomains, id),
        })),
      }));
    case "enterprise-help-desk":
      return helpDeskGroups.map((group) => ({
        id: group.id,
        title: cases(`enterprise-help-desk.groups.${group.id}`),
        items: group.domains.map((id) => ({
          id,
          label: cases(`enterprise-help-desk.domains.${id}`),
          number: domainNumber(helpDeskDomains, id),
        })),
      }));
    default:
      return [];
  }
}

export async function CaseStudy({ project }: CaseStudyProps) {
  const cases = await getTranslations("Cases");
  const experienceCopy = await getTranslations("Experience");
  const roles = await getTranslations("Roles");
  const impact = await getTranslations("Impact");
  const projectsCopy = await getTranslations("Projects");
  const productsCopy = await getTranslations("Products");
  const common = await getTranslations("Common");
  const locale = await getLocale();
  const entry = getExperience(project.experienceId);
  const next = nextCaseStudy(project.slug);
  const groups = contributionGroups(experienceCopy, cases, project);
  const capabilities = capabilityGroups(cases, project.slug);
  const employmentScoped = capabilities.length > 0;
  const metrics = impactMetrics.filter((metric) =>
    project.metricIds.some((id) => id === metric.id),
  );
  const endLabel = entry.end
    ? formatMonth(entry.end, locale)
    : common("present");

  return (
    <article className="py-[var(--section-space)]">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)] lg:items-end">
        <div>
          <Eyebrow>
            {String(project.order).padStart(2, "0")} /{" "}
            {caseCategory(cases, project.slug)}
          </Eyebrow>
          <h1 className="mt-4 font-display text-display-l text-balance">
            {caseTitle(cases, project.slug)}
          </h1>
          <p className="mt-5 max-w-[46rem] text-body-l text-secondary">
            {caseSummary(cases, project.slug)}
          </p>
        </div>
        <figure className="border border-border bg-surface p-4 sm:p-6">
          <ProjectVisual
            slug={project.slug}
            className="h-auto w-full text-foreground"
          />
          <figcaption className="mt-4 max-w-[42ch] text-body-sm text-muted">
            {cases("conceptual")}
          </figcaption>
        </figure>
      </Container>

      <Container className="mt-12 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <dl className="grid gap-5 self-start border-t border-border pt-5">
          <div>
            <dt className="font-mono text-label text-muted uppercase">
              {cases("organization")}
            </dt>
            <dd className="mt-2 text-body">{entry.organization}</dd>
          </div>
          <div>
            <dt className="font-mono text-label text-muted uppercase">
              {cases("role")}
            </dt>
            <dd className="mt-2 text-body">{roles(entry.roleId)}</dd>
          </div>
          <div>
            <dt className="font-mono text-label text-muted uppercase">
              {employmentScoped ? cases("employmentPeriod") : cases("period")}
            </dt>
            <dd className="mt-2 text-body">
              {formatMonth(entry.start, locale)} — {endLabel}
            </dd>
            {employmentScoped ? (
              <dd className="mt-2 text-body-sm text-muted">
                {cases("employmentNote")}
              </dd>
            ) : null}
          </div>
        </dl>

        <div className="flex flex-col gap-10">
          <section aria-labelledby="case-challenge">
            <h2 id="case-challenge" className="font-display text-heading-2">
              {cases("challengeTitle")}
            </h2>
            <p className="mt-4 max-w-[62ch] text-body-l text-secondary">
              {caseChallenge(cases, project.slug)}
            </p>
          </section>

          <section aria-labelledby="case-contribution">
            <h2 id="case-contribution" className="font-display text-heading-2">
              {cases("contributionTitle")}
            </h2>
            <div className="mt-5 flex flex-col gap-6">
              {groups.map((group) => (
                <div key={group.heading ?? "contribution"}>
                  {group.heading ? (
                    <h3 className="font-mono text-label text-accent uppercase">
                      {group.heading}
                    </h3>
                  ) : null}
                  <ul className="mt-3 flex flex-col gap-2.5 text-body text-secondary">
                    {group.items.map((item) => (
                      <li key={item} className="border-l border-border pl-4">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {capabilities.length > 0 ? (
            <section aria-labelledby="case-capabilities">
              <h2
                id="case-capabilities"
                className="font-display text-heading-2"
              >
                {cases("capabilitiesTitle")}
              </h2>
              <CapabilityGroups
                groups={capabilities}
                scope="capability"
                className="mt-5"
              />
            </section>
          ) : null}

          <section aria-labelledby="case-stack">
            <h2 id="case-stack" className="font-display text-heading-3">
              {cases("stackTitle")}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <li
                  key={technology}
                  className="border border-border px-3 py-2 font-mono text-label uppercase"
                >
                  {technology}
                </li>
              ))}
            </ul>
          </section>

          {metrics.length > 0 ? (
            <section aria-labelledby="case-outcomes">
              <h2 id="case-outcomes" className="font-display text-heading-3">
                {cases("outcomesTitle")}
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {metrics.map((metric) => (
                  <li key={metric.id} className="border border-border p-5">
                    <p className="font-display text-heading-1">
                      {metric.value}
                    </p>
                    <p className="mt-2 text-body-sm text-secondary">
                      {metricLabel(impact, metric.id)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <ProjectGallery
            media={project.media}
            locale={locale}
            title={productsCopy("galleryTitle")}
          />

          <section aria-labelledby="case-related">
            <h2 id="case-related" className="font-display text-heading-3">
              {cases("relatedTitle")}
            </h2>
            <p className="mt-3 text-body text-secondary">
              {entry.organization}
            </p>
            <TextLink href="/#experience" className="mt-4">
              {cases("viewExperience")}
            </TextLink>
          </section>
        </div>
      </Container>

      <Container className="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <TextLink href="/projects">{projectsCopy("back")}</TextLink>
        {next ? (
          <Link
            href={`/projects/${next.slug}`}
            className="inline-flex min-h-11 items-center font-mono text-label text-accent uppercase"
          >
            {cases("next")} — {caseTitle(cases, next.slug)}
          </Link>
        ) : null}
      </Container>
    </article>
  );
}
