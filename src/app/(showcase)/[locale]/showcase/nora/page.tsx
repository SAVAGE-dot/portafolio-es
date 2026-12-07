import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { NoraSite } from "@/showcases/nora/nora-site";

type Props = PageProps<"/[locale]/showcase/nora">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("nora");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "nora");
}

export default async function NoraShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <NoraSite locale={locale} />;
}
