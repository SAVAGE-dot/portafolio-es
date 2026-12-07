import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { HomePage } from "@/features/home/home-page";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export async function generateMetadata(
  props: PageProps<"/[locale]">,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });

  return withSocial(locale, {
    title: { absolute: t("title") },
    description: t("description"),
    alternates: localizedAlternates(locale, "/"),
  });
}

export default function Home() {
  return (
    <>
      <PageTransition />
      <HomePage />
    </>
  );
}
