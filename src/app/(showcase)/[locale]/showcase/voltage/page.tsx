import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { VoltageSite } from "@/showcases/voltage/voltage-site";

type Props = PageProps<"/[locale]/showcase/voltage">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("voltage");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "voltage");
}

export default async function VoltageShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <VoltageSite locale={locale} />;
}
