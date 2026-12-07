import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { WanderSite } from "@/showcases/wander/wander-site";

type Props = PageProps<"/[locale]/showcase/wander">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("wander");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "wander");
}

export default async function WanderShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <WanderSite locale={locale} />;
}
