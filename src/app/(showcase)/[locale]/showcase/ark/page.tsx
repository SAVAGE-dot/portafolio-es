import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { ArkSite } from "@/showcases/ark/ark-site";

type Props = PageProps<"/[locale]/showcase/ark">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("ark");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "ark");
}

export default async function ArkShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <ArkSite locale={locale} />;
}
