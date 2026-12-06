import type { ComponentType } from "react";
import type { ExperienceSlug } from "@/content/experiences";
import type { AppLocale } from "@/i18n/routing";

export type ShowcaseProps = { locale: AppLocale };

type ShowcaseLoader = () => Promise<ComponentType<ShowcaseProps>>;

/**
 * One dynamic import per brand. A showcase's code, stylesheet, and fonts are
 * only reached from its own route, never from the portfolio or the gallery.
 * The `Record` type makes a registered experience without a loader a compile
 * error.
 */
const loaders: Record<ExperienceSlug, ShowcaseLoader> = {
  auren: async () => (await import("./auren/auren-site")).AurenSite,
};

export function loadShowcase(slug: ExperienceSlug) {
  return loaders[slug]();
}
