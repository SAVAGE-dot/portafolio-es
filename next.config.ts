import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** Slugs published before the products had confirmed names. */
const renamedProjects = [
  { from: "independent-pos", to: "kipukitchen" },
  { from: "itsm", to: "khiputicket" },
] as const;

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // CSS Modules are left to the built-in pipeline: forcing them through
      // `as: "*.css"` would turn them into global styles.
      "*.css": {
        condition: { not: { path: "**/*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  redirects() {
    return Promise.resolve(
      renamedProjects.flatMap(({ from, to }) => [
        {
          source: `/:locale(es|en)/projects/${from}`,
          destination: `/:locale/projects/${to}`,
          permanent: true,
        },
        {
          source: `/projects/${from}`,
          destination: `/projects/${to}`,
          permanent: true,
        },
      ]),
    );
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
