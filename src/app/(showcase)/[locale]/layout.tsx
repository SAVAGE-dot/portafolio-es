import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { getMetadataBase } from "@/lib/metadata";

/**
 * Root layout of the Digital Experiences showcases. It is deliberately bare:
 * no portfolio header, footer, theme provider, fonts, or global stylesheet.
 * Each brand brings its own identity. Going between a showcase and the
 * portfolio is a full document navigation, because they are separate roots.
 */
type ShowcaseLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  robots: { index: true, follow: true },
};

export default async function ShowcaseLayout({
  children,
  params,
}: ShowcaseLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    redirect(`/${routing.defaultLocale}`);
  }

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
