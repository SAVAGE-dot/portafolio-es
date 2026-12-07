import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { AurenSite } from "@/showcases/auren/auren-site";

type Props = PageProps<"/[locale]/showcase/auren">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("auren");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "auren");
}

export default async function AurenShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <AurenSite locale={locale} />;
}
