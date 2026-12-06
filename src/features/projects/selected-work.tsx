import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionIndex } from "@/components/ui/section-index";
import { khipuTicketDomains, kipuKitchenGroups } from "@/content/capabilities";
import { getExperience } from "@/content/experience";
import { impactMetrics } from "@/content/impact";
import {
  featuredProjects,
  independentProducts,
  secondaryProjects,
  type CaseStudyEntry,
  type IndependentEntry,
  type ProjectEntry,
} from "@/content/projects";
import { Link } from "@/i18n/navigation";
import {
  caseSummary,
  caseTitle,
  productSummary,
  productType,
} from "./case-copy";
import { ProjectVisual } from "./visuals/project-visual";

export async function SelectedWorkSection() {
  const t = await getTranslations("SelectedWork");
  const featured = featuredProjects();
  const secondary = secondaryProjects();

  return (
    <Section id="work">
      <Container>
        <SectionIndex value={`04 / ${t("chapter")}`} />
        <h2
          id="work-title"
          data-chapter-heading
          className="mt-3 max-w-3xl font-display text-heading-1 text-balance"
        >
          {t("title")}
        </h2>
        <p
          data-chapter-intro
          className="mt-5 max-w-[46rem] text-body-l text-secondary"
        >
          {t("intro")}
        </p>

        <section aria-labelledby="work-independent" className="mt-10">
          <h3
            id="work-independent"
            className="font-mono text-label text-accent uppercase"
          >
            {t("independentHeading")}
          </h3>
          <ul className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-5">
            {independentProducts.map((project) => (
              <li key={project.slug} data-work-card data-work-flagship>
                <FlagshipCard
                  project={project}
                  viewProduct={t("viewProduct")}
                />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="work-professional" className="mt-12">
          <h3
            id="work-professional"
            className="font-mono text-label text-accent uppercase"
          >
            {t("professionalHeading")}
          </h3>
          <ul className="mt-4 grid gap-4 lg:grid-cols-12 lg:gap-5">
            {featured.map((project, index) => (
              <li
                key={project.slug}
                data-work-card
                className={
                  index === 0
                    ? "lg:col-span-7"
                    : index === 1
                      ? "lg:col-span-5"
                      : "lg:col-span-12"
                }
              >
                <FeaturedCard
                  project={project}
                  viewCase={t("viewCase")}
                  wide={index === 2}
                />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="work-more" className="mt-12">
          <h3
            id="work-more"
            className="font-mono text-label text-muted uppercase"
          >
            {t("moreHeading")}
          </h3>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {secondary.map((project) => (
              <li key={project.slug} data-work-row>
                <SecondaryRow
                  project={project}
                  personalLabel={t("personalLabel")}
                  personalSummary={t("personalSummary")}
                />
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10">
          <ButtonLink href="/projects" variant="secondary">
            {t("viewAll")}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}

function domainCount(project: IndependentEntry) {
  switch (project.slug) {
    case "kipukitchen":
      return kipuKitchenGroups.length;
    case "khiputicket":
      return khipuTicketDomains.length;
    default: {
      const unhandled: never = project;
      return unhandled;
    }
  }
}

async function FlagshipCard({
  project,
  viewProduct,
}: {
  project: IndependentEntry;
  viewProduct: string;
}) {
  const products = await getTranslations("Products");

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="project-card group flex h-full flex-col border border-border bg-background motion-safe:transition hover:border-primary"
    >
      <div className="relative h-56 overflow-hidden border-b border-border bg-surface sm:h-72">
        <div data-parallax className="absolute inset-x-0 -top-4 -bottom-4">
          <ProjectVisual
            slug={project.slug}
            className="project-visual h-full w-full text-foreground"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 rounded-sm border border-border bg-background px-1.5 py-0.5 font-mono text-label text-muted"
        >
          {String(project.order).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="font-mono text-label text-accent uppercase">
          {products("label")}
        </p>
        <h4 className="mt-3 font-display text-heading-1">{project.name}</h4>
        <p className="mt-2 font-display text-heading-3 text-secondary">
          {productType(products, project.slug)}
        </p>
        <p className="mt-4 max-w-[52ch] text-body-sm text-secondary">
          {productSummary(products, project.slug)}
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="border border-border px-2 py-1 font-mono text-label text-muted uppercase"
            >
              {technology}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
          <p className="inline-flex items-center gap-2 font-mono text-label text-accent uppercase">
            {viewProduct}
            <span
              aria-hidden="true"
              className="inline-block motion-safe:transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </p>
          <p className="font-mono text-label text-muted uppercase">
            {products("domainCount", { count: domainCount(project) })}
          </p>
        </div>
      </div>
    </Link>
  );
}

async function FeaturedCard({
  project,
  viewCase,
  wide,
}: {
  project: CaseStudyEntry;
  viewCase: string;
  wide: boolean;
}) {
  const cases = await getTranslations("Cases");
  const metric = impactMetrics.find((item) =>
    project.metricIds.some((id) => id === item.id),
  );

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`project-card group flex h-full flex-col border border-border bg-background motion-safe:transition hover:border-primary ${wide ? "lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" : ""}`}
    >
      <div
        className={`relative overflow-hidden border-border bg-surface ${wide ? "h-52 border-b sm:h-60 lg:h-full lg:min-h-72 lg:border-r lg:border-b-0" : "h-52 border-b sm:h-64"}`}
      >
        <div data-parallax className="absolute inset-x-0 -top-4 -bottom-4">
          <ProjectVisual
            slug={project.slug}
            className="project-visual h-full w-full text-foreground"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 rounded-sm border border-border bg-background px-1.5 py-0.5 font-mono text-label text-muted"
        >
          {String(project.order).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="font-mono text-label text-muted uppercase">
          {getExperience(project.experienceId).organization}
        </p>
        <h4 className="mt-3 font-display text-heading-2">
          {caseTitle(cases, project.slug)}
        </h4>
        <p className="mt-3 max-w-[42ch] text-body-sm text-secondary">
          {caseSummary(cases, project.slug)}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <p className="inline-flex items-center gap-2 font-mono text-label text-accent uppercase">
            {viewCase}
            <span
              aria-hidden="true"
              className="inline-block motion-safe:transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </p>
          {metric ? (
            <p className="font-display text-heading-2">{metric.value}</p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

async function SecondaryRow({
  project,
  personalLabel,
  personalSummary,
}: {
  project: Exclude<ProjectEntry, IndependentEntry>;
  personalLabel: string;
  personalSummary: string;
}) {
  const cases = await getTranslations("Cases");
  let title: string;
  let summary: string;
  let meta: string;
  switch (project.category) {
    case "personal":
      title = project.name;
      summary = personalSummary;
      meta = personalLabel;
      break;
    default:
      title = caseTitle(cases, project.slug);
      summary = caseSummary(cases, project.slug);
      meta = getExperience(project.experienceId).organization;
  }

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="grid gap-2 py-5 motion-safe:transition hover:text-accent sm:grid-cols-[9rem_minmax(0,16rem)_minmax(0,1fr)] sm:items-baseline sm:gap-6"
    >
      <span className="font-mono text-label text-muted uppercase">{meta}</span>
      <span className="font-display text-heading-3">{title}</span>
      <span className="text-body-sm text-secondary">{summary}</span>
    </Link>
  );
}
