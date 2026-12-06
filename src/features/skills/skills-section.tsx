import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionIndex } from "@/components/ui/section-index";
import { SkillsList } from "./skills-list";

export async function SkillsSection() {
  const t = await getTranslations("Skills");

  return (
    <Section id="skills">
      <Container>
        <SectionIndex value={`06 / ${t("chapter")}`} />
        <SectionHeading id="skills-title">{t("title")}</SectionHeading>
        <p
          data-chapter-intro
          className="mt-5 max-w-[46rem] text-body-l text-secondary"
        >
          {t("intro")}
        </p>
        <SkillsList />
      </Container>
    </Section>
  );
}
