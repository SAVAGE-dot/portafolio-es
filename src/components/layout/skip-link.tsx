import { getTranslations } from "next-intl/server";

export async function SkipLink() {
  const t = await getTranslations("Common");

  return (
    <a
      href="#content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-foreground"
    >
      {t("skipToContent")}
    </a>
  );
}
