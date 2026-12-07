import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { PulseSite } from "@/showcases/pulse/pulse-site";

type Props = PageProps<"/[locale]/showcase/pulse">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("pulse");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "pulse");
}

export default async function PulseShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <PulseSite locale={locale} />;
}
