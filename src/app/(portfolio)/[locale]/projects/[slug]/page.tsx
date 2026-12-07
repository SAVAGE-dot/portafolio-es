import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import {
  productType,
  projectSummary,
  projectTitle,
} from "@/features/projects/case-copy";
import { ProjectPage } from "@/features/projects/project-page";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      locale,
      slug: project.slug,
    })),
  );
}

export async function generateMetadata(
  props: PageProps<"/[locale]/projects/[slug]">,
): Promise<Metadata> {
  const { locale, slug } = await props.params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const project = getProject(slug);
  if (!project) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const copy = {
    cases: await getTranslations({ locale, namespace: "Cases" }),
    projects: await getTranslations({ locale, namespace: "Projects" }),
    products: await getTranslations({ locale, namespace: "Products" }),
  };
  const title =
    project.category === "independent"
      ? `${project.name} · ${productType(copy.products, project.slug)}`
      : projectTitle(copy, project);
  const description =
    project.category === "personal"
      ? t("projectDescription")
      : projectSummary(copy, project);

  return withSocial(locale, {
    title,
    description,
    alternates: localizedAlternates(locale, `/projects/${project.slug}`),
  });
}

export default async function Project(
  props: PageProps<"/[locale]/projects/[slug]">,
) {
  const { slug } = await props.params;
  if (!getProject(slug)) {
    notFound();
  }

  return (
    <>
      <PageTransition />
      <ProjectPage slug={slug} />
    </>
  );
}
