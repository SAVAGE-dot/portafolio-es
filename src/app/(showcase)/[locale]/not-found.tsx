import { getLocale, getTranslations } from "next-intl/server";

/** Bare fallback for an unknown showcase. It carries no brand on purpose. */
export default async function ShowcaseNotFound() {
  const locale = await getLocale();
  const t = await getTranslations("Experiences.notFound");

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeContent: "center",
        gap: "1rem",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
        textAlign: "center",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "1.5rem" }}>{t("title")}</h1>
      <p style={{ margin: 0 }}>{t("body")}</p>
      <p style={{ margin: 0 }}>
        <a href={`/${locale}/experiences`}>{t("back")}</a>
      </p>
    </main>
  );
}
