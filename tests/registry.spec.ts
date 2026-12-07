import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { experiences } from "../src/content/experiences";

/**
 * Guards for the experience registry. Since 5D.6C every brand has its own
 * static page, so the compiler no longer proves that a registered experience
 * has a route. These tests do.
 */

const showcaseRoot = join(
  process.cwd(),
  "src",
  "app",
  "(showcase)",
  "[locale]",
  "showcase",
);

const namespaceOf = (slug: string) => slug[0].toUpperCase() + slug.slice(1);

test("registry lists the twelve experiences, each with a unique slug and order", () => {
  expect(experiences).toHaveLength(12);
  expect(new Set(experiences.map((entry) => entry.slug)).size).toBe(12);
  expect(new Set(experiences.map((entry) => entry.order)).size).toBe(12);
});

test("every registered experience has a route file and no route is orphaned", () => {
  const slugs = experiences.map((entry) => entry.slug).sort();
  for (const slug of slugs) {
    expect(existsSync(join(showcaseRoot, slug, "page.tsx")), slug).toBe(true);
  }
  const folders = readdirSync(showcaseRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  expect(folders).toEqual(slugs);
});

test("every registered experience has copy, a case and a brand namespace in both languages", () => {
  for (const messages of [es, en]) {
    for (const { slug } of experiences) {
      const item = (
        messages.Experiences.items as Record<
          string,
          { tagline: string; brief: string; artDirection: string }
        >
      )[slug];
      expect(item?.tagline, `${slug} tagline`).toBeTruthy();
      expect(item?.brief, `${slug} brief`).toBeTruthy();
      expect(item?.artDirection, `${slug} art direction`).toBeTruthy();
      const brand = (messages as Record<string, unknown>)[namespaceOf(slug)];
      expect(brand, `${slug} namespace`).toBeTruthy();
    }
  }
});

test("every registered experience serves its showcase and case in both languages", async ({
  request,
}) => {
  for (const locale of ["es", "en"]) {
    for (const { slug } of experiences) {
      for (const path of [
        `/${locale}/showcase/${slug}`,
        `/${locale}/experiences/${slug}`,
      ]) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
      }
    }
  }
});

test("every registered experience has a thumbnail on its gallery card and a case page", async ({
  page,
}) => {
  for (const locale of ["es", "en"]) {
    await page.goto(`/${locale}/experiences`);
    await expect(page.locator("[data-experience]")).toHaveCount(12);
    for (const { slug } of experiences) {
      const card = page.locator(`[data-experience="${slug}"]`);
      await expect(card, `${slug} card`).toHaveCount(1);
      // SVG art for most brands; MONOGRAPH is a photo collage.
      const art = card.locator("svg, img").first();
      await expect(art, `${slug} thumbnail`).toBeAttached();
      const box = await art.boundingBox();
      expect(box?.width ?? 0, `${slug} thumbnail size`).toBeGreaterThan(40);
      await expect(
        card.locator(`a[href='/${locale}/experiences/${slug}']`),
        `${slug} case link`,
      ).toHaveCount(1);
    }
  }
});

test("unknown routes return 404 in both languages", async ({ request }) => {
  for (const path of [
    "/es/showcase/no-existe",
    "/en/showcase/missing",
    "/xx/showcase/ark",
    "/es/showcase",
    "/es/experiences/no-existe",
    "/en/experiences/missing",
    "/es/projects/no-existe",
    "/en/projects/missing",
    "/es/no-existe",
    "/en/missing",
    "/xx",
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});

test("a 404 page keeps the document valid and offers a way back", async ({
  page,
}) => {
  const response = await page.goto("/en/showcase/missing");
  expect(response?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", /./);
  await expect(page.locator("a[href]").first()).toBeAttached();
});

test("robots.txt allows crawling and sitemap.xml is valid", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toMatch(/User-Agent: \*/i);
  expect(robotsText).toMatch(/Allow: \//);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("<urlset");

  // Without NEXT_PUBLIC_SITE_URL the sitemap is intentionally empty and
  // robots.txt has no Sitemap line. With it, both must be complete.
  if (xml.includes("<loc>")) {
    expect(robotsText).toMatch(/Sitemap: https?:\/\//);
    for (const { slug } of experiences) {
      for (const locale of ["es", "en"]) {
        expect(xml).toContain(`/${locale}/showcase/${slug}</loc>`);
        expect(xml).toContain(`/${locale}/experiences/${slug}</loc>`);
      }
    }
    expect(xml).toContain('hreflang="es"');
    expect(xml).toContain('hreflang="en"');
  } else {
    expect(robotsText).not.toMatch(/Sitemap:/);
  }
});

/* Fallbacks without WebGL */

async function withoutWebGL(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (typeof type === "string" && type.startsWith("webgl")) {
        return null;
      }
      return (
        original as (this: HTMLCanvasElement, ...args: unknown[]) => unknown
      ).call(this, type, ...rest);
    } as typeof original;
  });
  return errors;
}

test("AETHER without WebGL keeps the poster, the text fallback and the playground", async ({
  page,
}) => {
  const errors = await withoutWebGL(page);
  await page.goto("/es/showcase/aether");
  await expect(
    page.getByText(es.Aether.playground.stage.fallback),
  ).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);

  await page
    .getByRole("button", { name: es.Aether.playground.presets.storm.label })
    .click();
  await expect(
    page.getByText(es.Aether.playground.reading.title),
  ).toBeVisible();
  await expect(
    page.getByLabel(es.Aether.playground.shapes.helix),
  ).toBeAttached();
  expect(errors).toEqual([]);
});

test("VOLTAGE without WebGL still configures the car", async ({ page }) => {
  const errors = await withoutWebGL(page);
  await page.goto("/es/showcase/voltage");
  const root = page.locator("[data-configurator]");
  await root.scrollIntoViewIfNeeded();
  await root
    .locator("label", { hasText: es.Voltage.configure.finishes.cobalt })
    .click();
  await expect(root.locator("[data-finish]")).toHaveAttribute(
    "data-finish",
    "cobalt",
  );
  expect(errors).toEqual([]);
});

test("ORBIT without WebGL renders its sections without errors", async ({
  page,
}) => {
  const errors = await withoutWebGL(page);
  await page.goto("/es/showcase/orbit");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-workspace]")).toBeAttached();
  expect(errors).toEqual([]);
});
