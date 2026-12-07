import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** Slugs published before the products had confirmed names. */
const renamedProjects = [
  { from: "independent-pos", to: "kipukitchen" },
  { from: "itsm", to: "khiputicket" },
] as const;

/**
 * Content Security Policy. Everything the site loads is self-hosted (fonts,
 * images, the GLB, scripts), so `default-src` stays `self`.
 *
 * - `script-src` needs `unsafe-inline` for the inline bootstrap and flight
 *   data Next.js emits. A nonce would force every page to render per request
 *   (no static HTML), which is not worth it for a content site with no user
 *   HTML; `object-src none`, `base-uri` and `form-action` close the usual gaps.
 *   No `unsafe-eval`: React, GSAP and three.js do not need it in production.
 *   `wasm-unsafe-eval` only allows compiling WebAssembly (the glTF Meshopt
 *   decoder in VOLTAGE), not JavaScript eval; `connect-src blob: data:` lets
 *   the glTF loader read its embedded buffers and textures.
 * - `style-src` needs `unsafe-inline` for React `style` props and Next styles.
 * - WebGL: `blob:` for textures and workers, `data:` for inline images.
 *
 * It ships in Report-Only by default. Set `CSP_MODE=enforce` at build time
 * (docker build arg) to impose it once the browser console shows no reports.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const cspHeaderName =
  process.env.CSP_MODE === "enforce"
    ? "Content-Security-Policy"
    : "Content-Security-Policy-Report-Only";

const securityHeaders = [
  { key: cspHeaderName, value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
] as const;

const nextConfig: NextConfig = {
  // Self-contained server for the Docker image (`node server.js`).
  output: "standalone",
  poweredByHeader: false,
  headers() {
    return Promise.resolve([
      { source: "/:path*", headers: [...securityHeaders] },
    ]);
  },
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
