import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ExperiencesPage } from "@/features/experiences/experiences-page";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export async function generateMetadata(
  props: PageProps<"/[locale]/experiences">,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Experiences" });

  return withSocial(locale, {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: localizedAlternates(locale, "/experiences"),
  });
}

export default function Experiences() {
  return (
    <>
      <PageTransition />
      <ExperiencesPage />
    </>
  );
}
