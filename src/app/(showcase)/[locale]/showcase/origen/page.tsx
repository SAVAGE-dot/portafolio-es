import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { OrigenSite } from "@/showcases/origen/origen-site";

type Props = PageProps<"/[locale]/showcase/origen">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("origen");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "origen");
}

export default async function OrigenShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <OrigenSite locale={locale} />;
}
