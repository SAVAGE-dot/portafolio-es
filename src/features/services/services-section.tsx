import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionIndex } from "@/components/ui/section-index";
import { services, type ServiceId } from "@/content/services";

function serviceCopy(
  t: Awaited<ReturnType<typeof getTranslations<"Services">>>,
  id: ServiceId,
) {
  switch (id) {
    case "full-stack":
      return { title: t("full-stack.title"), body: t("full-stack.body") };
    case "enterprise":
      return { title: t("enterprise.title"), body: t("enterprise.body") };
    case "apis":
      return { title: t("apis.title"), body: t("apis.body") };
    case "modernization":
      return {
        title: t("modernization.title"),
        body: t("modernization.body"),
      };
    case "performance":
      return {
        title: t("performance.title"),
        body: t("performance.body"),
      };
    case "consulting":
      return { title: t("consulting.title"), body: t("consulting.body") };
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

export async function ServicesSection() {
  const t = await getTranslations("Services");

  return (
    <Section id="services">
      <Container>
        <SectionIndex value={`07 / ${t("chapter")}`} />
        <SectionHeading id="services-title">{t("title")}</SectionHeading>
        <p
          data-chapter-intro
          className="mt-5 max-w-[46rem] text-body-l text-secondary"
        >
          {t("intro")}
        </p>
        <ul className="mt-8 grid gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const copy = serviceCopy(t, service.id);
            return (
              <li key={service.id} className="relative pt-5">
                <span
                  aria-hidden="true"
                  data-service-rule
                  className="service-rule absolute top-0 left-0 h-px w-full"
                />
                <div data-service>
                  <p className="font-mono text-label text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-3 font-display text-heading-3">
                    {copy.title}
                  </h3>
                  <p className="mt-3 max-w-[36ch] text-body-sm text-secondary">
                    {copy.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-10">
          <ButtonLink data-magnetic="" href="/contact">
            {t("action")}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
