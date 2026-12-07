import type { MetadataRoute } from "next";
import { getMetadataBase } from "@/lib/metadata";

/**
 * Everything public is crawlable. The sitemap line needs an absolute origin,
 * so it appears only when NEXT_PUBLIC_SITE_URL is set at build time.
 */
export default function robots(): MetadataRoute.Robots {
  const base = getMetadataBase();

  return {
    rules: { userAgent: "*", allow: "/" },
    ...(base ? { sitemap: new URL("/sitemap.xml", base).toString() } : {}),
  };
}
