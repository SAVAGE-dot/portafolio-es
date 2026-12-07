import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getExperience } from "@/content/experience";
import {
  caseStudies,
  independentProducts,
  personalProjects,
} from "@/content/projects";
import { Link } from "@/i18n/navigation";
import {
  caseCategory,
  caseSummary,
  caseTitle,
  productSummary,
  productType,
} from "./case-copy";
import { ProjectCatalog } from "./project-catalog";
import { ProjectVisual } from "./visuals/project-visual";

export async function ProjectsPage() {
  const t = await getTranslations("Projects");
  const cases = await getTranslations("Cases");
  const products = await getTranslations("Products");

  return (
    <Container className="flex flex-col gap-10 py-[var(--section-space)]">
      <header className="max-w-3xl">
        <Eyebrow>01</Eyebrow>
        <h1 className="mt-4 font-display text-display-l text-balance">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-[65ch] text-body-l text-secondary">
          {t("intro")}
        </p>
      </header>
      <ProjectCatalog
        label={t("filterLabel")}
        names={{
          all: t("filterAll"),
          professional: t("filterProfessional"),
          independent: t("filterIndependent"),
          personal: t("filterPersonal"),
        }}
      >
        <section
          data-kind="independent"
          aria-labelledby="projects-independent"
          className="mt-10"
        >
          <h2 id="projects-independent" className="font-display text-heading-2">
            {t("independentHeading")}
          </h2>
          <p className="mt-3 max-w-[60ch] text-body-sm text-secondary">
            {t("independentIntro")}
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {independentProducts.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  data-scroll-reveal
                  className="project-card group flex h-full flex-col border border-border bg-background motion-safe:transition hover:border-primary"
                >
                  <ProjectVisual
                    slug={project.slug}
                    className="h-48 w-full border-b border-border bg-surface text-foreground"
                  />
                  <span className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
                    <span className="flex items-center justify-between gap-4 font-mono text-label uppercase">
                      <span className="text-accent">
                        {t("independentLabel")}
                      </span>
                      <span className="text-muted">
                        {String(project.order).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="font-display text-heading-1">
                      {project.name}
                    </span>
                    <span className="font-display text-heading-3 text-secondary">
                      {productType(products, project.slug)}
                    </span>
                    <span className="max-w-[52ch] text-body-sm text-secondary">
                      {productSummary(products, project.slug)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section
          data-kind="professional"
          aria-labelledby="projects-professional"
          className="mt-12"
        >
          <h2
            id="projects-professional"
            className="font-display text-heading-2"
          >
            {t("professionalHeading")}
          </h2>
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {caseStudies.map((project) => (
              <li key={project.slug} className="lg:first:col-span-2">
                <Link
                  href={`/projects/${project.slug}`}
                  data-scroll-reveal
                  className="project-card group flex h-full flex-col border border-border bg-background motion-safe:transition hover:border-primary"
                >
                  <ProjectVisual
                    slug={project.slug}
                    className="h-40 w-full border-b border-border bg-surface text-foreground"
                  />
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <p className="font-mono text-label text-muted uppercase">
                      {caseCategory(cases, project.slug)}
                    </p>
                    <h3 className="font-display text-heading-2">
                      {caseTitle(cases, project.slug)}
                    </h3>
                    <p className="text-body-sm text-secondary">
                      {getExperience(project.experienceId).organization}
                    </p>
                    <p className="max-w-[52ch] text-body-sm text-secondary">
                      {caseSummary(cases, project.slug)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section
          data-kind="personal"
          aria-labelledby="projects-personal"
          className="mt-12"
        >
          <h2 id="projects-personal" className="font-display text-heading-2">
            {t("personalHeading")}
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {personalProjects.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  data-scroll-reveal
                  className="project-card flex h-full flex-col gap-4 border border-border bg-background p-6 motion-safe:transition hover:border-primary"
                >
                  <span className="font-mono text-label text-accent uppercase">
                    {t("personalLabel")}
                  </span>
                  <span className="font-display text-heading-1">
                    {project.name}
                  </span>
                  <span className="max-w-[65ch] text-body-sm text-secondary">
                    {t("summary")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </ProjectCatalog>
    </Container>
  );
}
