import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { TextLink } from "@/components/ui/text-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getProject } from "@/content/projects";
import { CaseStudy } from "./case-study";
import { ProductShowcase } from "./product-showcase";

type ProjectPageProps = {
  slug: string;
};

export async function ProjectPage({ slug }: ProjectPageProps) {
  const project = getProject(slug);
  if (!project) {
    notFound();
  }

  switch (project.publication) {
    case "case-study":
      return <CaseStudy project={project} />;
    case "showcase":
      return <ProductShowcase project={project} />;
    default:
      break;
  }

  const t = await getTranslations("Projects");

  return (
    <Container className="py-[var(--section-space)]">
      <div
        data-project-kind={project.category}
        className="flex max-w-3xl flex-col gap-6"
      >
        <Eyebrow>{t("personalLabel")}</Eyebrow>
        <h1 className="font-display text-display-l text-balance">
          {project.name}
        </h1>
        <p className="max-w-[65ch] text-body-l text-secondary">
          {t("summary")}
        </p>
        <TextLink href="/projects">{t("back")}</TextLink>
      </div>
    </Container>
  );
}
