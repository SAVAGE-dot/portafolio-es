import { getTranslations } from "next-intl/server";
import { ChapterProgress } from "@/components/motion/chapter-progress";
import { MotionProvider } from "@/components/motion/motion-provider";
import { HeroSection } from "@/features/hero/hero-section";
import { ImpactSection } from "@/features/impact/impact-section";
import { AboutSection } from "@/features/about/about-section";
import { SelectedWorkSection } from "@/features/projects/selected-work";
import { ExperienceSection } from "@/features/experience/experience-section";
import { SkillsSection } from "@/features/skills/skills-section";
import { ServicesSection } from "@/features/services/services-section";
import { ContactCta } from "@/features/contact/contact-cta";

export async function HomePage() {
  const t = await getTranslations();
  const chapters = [
    { id: "intro", label: t("Home.chapter") },
    { id: "impact", label: t("Impact.chapter") },
    { id: "about", label: t("About.chapter") },
    { id: "work", label: t("SelectedWork.chapter") },
    { id: "experience", label: t("Experience.chapter") },
    { id: "skills", label: t("Skills.chapter") },
    { id: "services", label: t("Services.chapter") },
    { id: "contact", label: t("ContactCta.chapter") },
  ].map((chapter, index) => ({
    ...chapter,
    number: String(index + 1).padStart(2, "0"),
  }));

  return (
    <MotionProvider>
      <ChapterProgress label={t("Chapters.label")} chapters={chapters} />
      <HeroSection />
      <ImpactSection />
      <AboutSection />
      <SelectedWorkSection />
      <ExperienceSection />
      <SkillsSection />
      <ServicesSection />
      <ContactCta />
    </MotionProvider>
  );
}
