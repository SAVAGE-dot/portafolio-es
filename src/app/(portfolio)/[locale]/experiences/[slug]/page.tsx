import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { experiences, getExperience } from "@/content/experiences";
import { ExperienceCase } from "@/features/experiences/experience-case";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    experiences.map((experience) => ({ locale, slug: experience.slug })),
  );
}

export async function generateMetadata(
  props: PageProps<"/[locale]/experiences/[slug]">,
): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const experience = getExperience(slug);
  if (!hasLocale(routing.locales, locale) || !experience) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Experiences.items" });

  return withSocial(locale, {
    title: `${experience.brand} · ${t(`${experience.slug}.tagline`)}`,
    description: t(`${experience.slug}.description`),
    alternates: localizedAlternates(locale, `/experiences/${experience.slug}`),
  });
}

export default async function Experience(
  props: PageProps<"/[locale]/experiences/[slug]">,
) {
  const { slug } = await props.params;
  if (!getExperience(slug)) {
    notFound();
  }

  return (
    <>
      <PageTransition />
      <ExperienceCase slug={slug} />
    </>
  );
}
