import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { AetherSite } from "@/showcases/aether/aether-site";

type Props = PageProps<"/[locale]/showcase/aether">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("aether");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "aether");
}

export default async function AetherShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <AetherSite locale={locale} />;
}
