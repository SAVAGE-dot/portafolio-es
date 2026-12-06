import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <Container className="py-[var(--section-space)]">
      <div className="flex max-w-3xl flex-col gap-6">
        <Eyebrow>404</Eyebrow>
        <h1 className="font-display text-display-l text-balance">
          {t("title")}
        </h1>
        <p className="max-w-[65ch] text-body-l text-secondary">{t("body")}</p>
        <div>
          <ButtonLink href="/">{t("home")}</ButtonLink>
        </div>
      </div>
    </Container>
  );
}
