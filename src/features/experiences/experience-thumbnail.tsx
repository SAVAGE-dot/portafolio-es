import type { ExperienceSlug } from "@/content/experiences";
import { AurenHeroArt } from "@/showcases/auren/auren-art";
import { NoraHeroArt } from "@/showcases/nora/nora-art";
import { ElevateHeroArt } from "@/showcases/elevate/elevate-art";
import { OrbitHeroArt } from "@/showcases/orbit/orbit-art";
import { OrigenHeroArt } from "@/showcases/origen/origen-art";
import { WanderHeroArt } from "@/showcases/wander/wander-art";
import { VoltageHeroArt } from "@/showcases/voltage/voltage-art";

type ExperienceThumbnailProps = {
  slug: ExperienceSlug;
  className?: string;
};

/**
 * Pure SVG preview of each experience's main composition. It imports art only,
 * never a showcase stylesheet or font, so the gallery stays free of brand code.
 */
export function ExperienceThumbnail({
  slug,
  className = "",
}: ExperienceThumbnailProps) {
  switch (slug) {
    case "auren":
      return <AurenHeroArt className={className} />;
    case "nora":
      return <NoraHeroArt className={className} />;
    case "voltage":
      return <VoltageHeroArt className={className} />;
    case "orbit":
      return <OrbitHeroArt className={className} />;
    case "origen":
      return <OrigenHeroArt className={className} />;
    case "wander":
      return <WanderHeroArt className={className} />;
    case "elevate":
      return <ElevateHeroArt className={className} />;
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}
