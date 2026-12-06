import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { experiences, getExperience } from "@/content/experiences";
import { loadShowcase } from "@/showcases/registry";
import { routing } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/metadata";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    experiences.map((experience) => ({ locale, slug: experience.slug })),
  );
}

export async function generateViewport(
  props: PageProps<"/[locale]/showcase/[slug]">,
): Promise<Viewport> {
  const { slug } = await props.params;
  const experience = getExperience(slug);
  return experience ? { themeColor: experience.themeColor } : {};
}

export async function generateMetadata(
  props: PageProps<"/[locale]/showcase/[slug]">,
): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const experience = getExperience(slug);
  if (!hasLocale(routing.locales, locale) || !experience) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Experiences.items" });
  const title = `${experience.brand} · ${t(`${experience.slug}.tagline`)}`;
  const description = t(`${experience.slug}.description`);

  return {
    title,
    description,
    alternates: localizedAlternates(locale, `/showcase/${experience.slug}`),
    openGraph: { title, description, locale },
  };
}

export default async function ShowcasePage(
  props: PageProps<"/[locale]/showcase/[slug]">,
) {
  const { locale, slug } = await props.params;
  const experience = getExperience(slug);
  if (!hasLocale(routing.locales, locale) || !experience) {
    notFound();
  }

  const Showcase = await loadShowcase(experience.slug);
  return <Showcase locale={locale} />;
}
