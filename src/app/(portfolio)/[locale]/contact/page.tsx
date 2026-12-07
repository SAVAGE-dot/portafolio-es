import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ContactPage } from "@/features/contact/contact-page";
import { routing } from "@/i18n/routing";
import { localizedAlternates, withSocial } from "@/lib/metadata";

export async function generateMetadata(
  props: PageProps<"/[locale]/contact">,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });

  return withSocial(locale, {
    title: t("contactTitle"),
    description: t("contactDescription"),
    alternates: localizedAlternates(locale, "/contact"),
  });
}

export default function Contact() {
  return (
    <>
      <PageTransition />
      <ContactPage />
    </>
  );
}
