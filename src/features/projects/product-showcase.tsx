import { getLocale, getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import {
  khipuTicketDomains,
  khipuTicketStack,
  kipuKitchenGroups,
  kipuKitchenStack,
} from "@/content/capabilities";
import { getExperience } from "@/content/experience";
import {
  getProject,
  type IndependentEntry,
  type IndependentSlug,
} from "@/content/projects";
import { Link } from "@/i18n/navigation";
import {
  caseTitle,
  productSummary,
  productType,
  projectTitle,
} from "./case-copy";
import { KhipuTicketSections } from "./khiputicket-sections";
import { KipuKitchenSections } from "./kipukitchen-sections";
import { ProjectGallery } from "./project-gallery";
import { ProjectVisual } from "./visuals/project-visual";

type Products = Awaited<ReturnType<typeof getTranslations<"Products">>>;

type ProductShowcaseProps = {
  project: IndependentEntry;
};

function productDetails(t: Products, slug: IndependentSlug) {
  switch (slug) {
    case "kipukitchen": {
      const count = kipuKitchenGroups.length;
      return {
        facts: [
          { term: t("typeTitle"), value: t("kipukitchen.type") },
          { term: t("industryTitle"), value: t("kipukitchen.industry") },
          { term: t("platformsTitle"), value: t("kipukitchen.platforms") },
          { term: t("domainsTitle"), value: t("domainCount", { count }) },
        ],
        stack: kipuKitchenStack.map((entry) => ({
          id: entry.layer,
          label: t(`kipukitchen.layers.${entry.layer}`),
          technologies: entry.technologies,
        })),
        identity: t("kipukitchen.identity"),
      };
    }
    case "khiputicket": {
      const count = khipuTicketDomains.length;
      return {
        facts: [
          { term: t("typeTitle"), value: t("khiputicket.type") },
          { term: t("industryTitle"), value: t("khiputicket.industry") },
          { term: t("domainsTitle"), value: t("domainCount", { count }) },
        ],
        stack: khipuTicketStack.map((entry) => ({
          id: entry.layer,
          label: t(`khiputicket.layers.${entry.layer}`),
          technologies: entry.technologies,
        })),
        identity: t("khiputicket.identity"),
      };
    }
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}

export async function ProductShowcase({ project }: ProductShowcaseProps) {
  const t = await getTranslations("Products");
  const projectsCopy = await getTranslations("Projects");
  const cases = await getTranslations("Cases");
  const locale = await getLocale();
  const details = productDetails(t, project.slug);
  const related = project.related.flatMap((slug) => {
    const entry = getProject(slug);
    return entry ? [entry] : [];
  });

  return (
    <article data-product={project.slug} className="py-[var(--section-space)]">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,1fr)] lg:items-end">
        <div>
          <Eyebrow>
            {String(project.order).padStart(2, "0")} / {t("label")}
          </Eyebrow>
          <h1 className="mt-4 font-display text-display-l">{project.name}</h1>
          <p className="mt-3 font-display text-heading-3 text-balance text-accent">
            {productType(t, project.slug)}
          </p>
          <p className="mt-5 max-w-[46rem] text-body-l text-secondary">
            {productSummary(t, project.slug)}
          </p>
        </div>
        <figure className="border border-border bg-surface p-4 sm:p-6">
          <ProjectVisual
            slug={project.slug}
            className="h-auto w-full text-foreground"
          />
          <figcaption className="mt-4 max-w-[42ch] text-body-sm text-muted">
            {t("conceptual")}
          </figcaption>
        </figure>
      </Container>

      <Container className="mt-12 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <dl className="grid gap-5 self-start border-t border-border pt-5">
          {details.facts.map((fact) => (
            <div key={fact.term}>
              <dt className="font-mono text-label text-muted uppercase">
                {fact.term}
              </dt>
              <dd className="mt-2 text-body">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex min-w-0 flex-col gap-14">
          <section aria-labelledby="product-identity">
            <h2 id="product-identity" className="font-display text-heading-2">
              {t("identityTitle")}
            </h2>
            <p className="mt-4 max-w-[62ch] text-body-l text-secondary">
              {details.identity}
            </p>
          </section>

          <section aria-labelledby="product-stack">
            <h2 id="product-stack" className="font-display text-heading-2">
              {t("stackTitle")}
            </h2>
            <dl
              data-product-stack
              className="mt-5 grid border-t border-l border-border sm:grid-cols-2 xl:grid-cols-3"
            >
              {details.stack.map((layer) => (
                <div
                  key={layer.id}
                  className="border-r border-b border-border p-4"
                >
                  <dt className="font-mono text-label text-muted uppercase">
                    {layer.label}
                  </dt>
                  <dd className="mt-2 font-display text-heading-3">
                    {layer.technologies.join(" · ")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {project.slug === "kipukitchen" ? (
            <KipuKitchenSections />
          ) : (
            <KhipuTicketSections />
          )}

          <ProjectGallery
            media={project.media}
            locale={locale}
            title={t("galleryTitle")}
          />

          {related.length > 0 ? (
            <section aria-labelledby="product-related">
              <h2 id="product-related" className="font-display text-heading-3">
                {t("relatedTitle")}
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {related.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={`/projects/${entry.slug}`}
                      className="project-card flex h-full flex-col gap-2 border border-border p-5 motion-safe:transition hover:border-primary"
                    >
                      <span className="font-mono text-label text-muted uppercase">
                        {entry.publication === "case-study"
                          ? getExperience(entry.experienceId).organization
                          : entry.category === "independent"
                            ? t("label")
                            : projectsCopy("personalLabel")}
                      </span>
                      <span className="font-display text-heading-3">
                        {entry.publication === "case-study"
                          ? caseTitle(cases, entry.slug)
                          : projectTitle(
                              { cases, projects: projectsCopy, products: t },
                              entry,
                            )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section
            aria-labelledby="product-contact"
            className="border border-border bg-surface p-6 sm:p-8"
          >
            <h2 id="product-contact" className="font-display text-heading-2">
              {t("contactTitle")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-body text-secondary">
              {t("contactBody")}
            </p>
            <ButtonLink href="/contact" className="mt-6">
              {t("contactAction")}
            </ButtonLink>
          </section>
        </div>
      </Container>

      <Container className="mt-12 border-t border-border pt-6">
        <TextLink href="/projects">{projectsCopy("back")}</TextLink>
      </Container>
    </article>
  );
}
