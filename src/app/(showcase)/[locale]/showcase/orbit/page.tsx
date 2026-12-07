import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { OrbitSite } from "@/showcases/orbit/orbit-site";

type Props = PageProps<"/[locale]/showcase/orbit">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("orbit");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "orbit");
}

export default async function OrbitShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <OrbitSite locale={locale} />;
}
