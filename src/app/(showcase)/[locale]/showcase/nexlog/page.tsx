import type { Metadata } from "next";
import {
  showcaseLocale,
  showcaseLocaleParams,
  showcaseMetadata,
  showcaseViewport,
} from "@/showcases/route";
import { NexlogSite } from "@/showcases/nexlog/nexlog-site";

type Props = PageProps<"/[locale]/showcase/nexlog">;

export function generateStaticParams() {
  return showcaseLocaleParams();
}

export function generateViewport() {
  return showcaseViewport("nexlog");
}

export function generateMetadata(props: Props): Promise<Metadata> {
  return showcaseMetadata(props.params, "nexlog");
}

export default async function NexlogShowcasePage(props: Props) {
  const locale = await showcaseLocale(props.params);
  return <NexlogSite locale={locale} />;
}
