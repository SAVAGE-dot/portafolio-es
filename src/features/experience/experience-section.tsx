import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionIndex } from "@/components/ui/section-index";
import { ExperienceList } from "./experience-list";

export async function ExperienceSection() {
  const t = await getTranslations("Experience");

  return (
    <Section id="experience">
      <Container>
        <SectionIndex value={`05 / ${t("chapter")}`} />
        <SectionHeading id="experience-title">{t("title")}</SectionHeading>
        <p
          data-chapter-intro
          className="mt-5 max-w-[46rem] text-body-l text-secondary"
        >
          {t("intro")}
        </p>
        <ExperienceList />
      </Container>
    </Section>
  );
}
