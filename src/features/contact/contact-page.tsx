import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { TechnicalLabel } from "@/components/ui/technical-label";
import { ContactForm } from "./contact-form";

export async function ContactPage() {
  const t = await getTranslations("Contact");

  return (
    <Container className="py-[var(--section-space)]">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
        <div className="flex max-w-3xl flex-col gap-6 lg:self-start">
          <p className="font-mono text-label text-muted uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="max-w-[14ch] font-display text-display-l text-balance">
            {t("headline")}
          </h1>
          <p className="max-w-[65ch] text-body-l text-secondary">{t("body")}</p>
          <TechnicalLabel>{t("location")}</TechnicalLabel>
        </div>
        <ContactForm />
      </div>
    </Container>
  );
}
