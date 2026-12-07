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
  nora: async () => (await import("./nora/nora-site")).NoraSite,
  voltage: async () => (await import("./voltage/voltage-site")).VoltageSite,
  orbit: async () => (await import("./orbit/orbit-site")).OrbitSite,
  origen: async () => (await import("./origen/origen-site")).OrigenSite,
  wander: async () => (await import("./wander/wander-site")).WanderSite,
  elevate: async () => (await import("./elevate/elevate-site")).ElevateSite,
  ark: async () => (await import("./ark/ark-site")).ArkSite,
  monograph: async () =>
    (await import("./monograph/monograph-site")).MonographSite,
  aether: async () => (await import("./aether/aether-site")).AetherSite,
  nexlog: async () => (await import("./nexlog/nexlog-site")).NexlogSite,
  pulse: async () => (await import("./pulse/pulse-site")).PulseSite,
};

export function loadShowcase(slug: ExperienceSlug) {
  return loaders[slug]();
}
