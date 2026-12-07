import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { MonographSite } from "@/showcases/monograph/monograph-site";

type Props = PageProps<"/[locale]/showcase/monograph">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("monograph");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "monograph");
}

export default async function MonographShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <MonographSite locale={locale} />;
}
