import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { ElevateSite } from "@/showcases/elevate/elevate-site";

type Props = PageProps<"/[locale]/showcase/elevate">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("elevate");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "elevate");
}

export default async function ElevateShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <ElevateSite locale={locale} />;
}
