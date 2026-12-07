import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ProjectsPage } from "@/features/projects/projects-page";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export async function generateMetadata(
  props: PageProps<"/[locale]/projects">,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });

  return withSocial(locale, {
    title: t("projectsTitle"),
    description: t("projectsDescription"),
    alternates: localizedAlternates(locale, "/projects"),
  });
}

export default function Projects() {
  return (
    <>
      <PageTransition />
      <ProjectsPage />
    </>
  );
}
