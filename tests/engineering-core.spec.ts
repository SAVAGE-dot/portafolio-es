import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const core = "[data-engineering-core]";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  return () =>
    errors.filter(
      (entry) =>
        !entry.includes("favicon") && !entry.includes("data-cursor-ref"),
    );
}

async function blockWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (type.startsWith("webgl")) {
          return null;
        }
        return Reflect.apply(original, this, [type, ...rest]);
      },
    });
  });
}

async function waitForWebGL(page: Page) {
  await expect(page.locator(core)).toHaveAttribute(
    "data-render-mode",
    "webgl",
    {
      timeout: 20_000,
    },
  );
}

async function expectHeroIntact(page: Page, locale: "es" | "en" = "es") {
  const messages = locale === "es" ? es : en;
  const hero = page.locator("[data-hero]");
  await expect(
    page.getByRole("heading", { level: 1, name: "Ernesto Silva" }),
  ).toBeVisible();
  await expect(page.getByText(messages.Home.headlineLead)).toBeVisible();
  await expect(page.getByText(messages.Home.headlineTail)).toBeVisible();
  await expect(
    hero.getByRole("link", { name: messages.Home.exploreWork }),
  ).toBeVisible();
  await expect(
    hero.getByRole("link", { name: messages.Home.letsTalk }),
  ).toBeVisible();
}

test("hero is usable and shows the static core before scripts arrive", async ({
  page,
}) => {
  await page.route("**/_next/static/chunks/**", async (route) => {
    if (route.request().resourceType() === "script") {
      await new Promise((resolve) => setTimeout(resolve, 2_500));
    }
    await route.continue();
  });
  await page.goto("/es", { waitUntil: "commit" });
  await expectHeroIntact(page);
  await expect(page.locator(core)).toHaveAttribute(
    "data-render-mode",
    "fallback",
  );
  await expect(page.locator(`${core} [data-core-fallback]`)).toBeVisible();
  await expect(page.locator(`${core} canvas`)).toHaveCount(0);
});

test("without WebGL the static sculpture stays in place and no errors surface", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await blockWebGL(page);
  await page.goto("/es");
  const element = page.locator(core);
  await expect(element).toHaveAttribute("data-quality", "static");
  await expect(element).toHaveAttribute("data-render-mode", "fallback");
  await expect(page.locator(`${core} canvas`)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: es.Home.pauseMotion }),
  ).toHaveCount(0);

  const fallback = page.locator(`${core} [data-core-fallback]`);
  await expect(fallback).toBeVisible();
  const shape = await fallback.evaluate((svg) => {
    const box = svg.getBoundingClientRect();
    return {
      paths: svg.querySelectorAll("path").length,
      width: box.width,
      height: box.height,
      opacity: getComputedStyle(svg.parentElement ?? svg).opacity,
    };
  });
  expect(shape.paths).toBeGreaterThan(20);
  expect(shape.width).toBeGreaterThan(200);
  expect(shape.height).toBeGreaterThan(200);
  expect(shape.opacity).toBe("1");

  await expectHeroIntact(page);
  expect(errors()).toEqual([]);
});

test("the WebGL swap does not shift the layout", async ({ page }) => {
  await page.goto("/es");
  const element = page.locator(core);
  const before = await element.boundingBox();
  await waitForWebGL(page);
  const after = await element.boundingBox();
  expect(after).toEqual(before);

  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry as PerformanceEntry & {
              value: number;
              hadRecentInput: boolean;
            };
            if (!layoutShift.hadRecentInput) {
              total += layoutShift.value;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 500);
      }),
  );
  expect(shift).toBeLessThan(0.02);
});

test("a lost WebGL context falls back without breaking the hero", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await waitForWebGL(page);
  await page.locator(`${core} canvas`).evaluate((canvas) => {
    const context =
      (canvas as HTMLCanvasElement).getContext("webgl2") ??
      (canvas as HTMLCanvasElement).getContext("webgl");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  const element = page.locator(core);
  await expect(element).toHaveAttribute("data-quality", "static");
  await expect(element).toHaveAttribute("data-render-mode", "fallback");
  await expect(page.locator(`${core} canvas`)).toHaveCount(0);
  await expect(page.locator(`${core} [data-core-fallback]`)).toBeVisible();
  await expectHeroIntact(page);
  expect(errors()).toEqual([]);
});

test("reduced motion renders a still core without a pause control", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  const element = page.locator(core);
  await expect(element).toHaveAttribute("data-motion", "reduced");
  await expect(element).not.toHaveAttribute("data-quality", "pending");
  await expect(
    page.getByRole("button", { name: es.Home.pauseMotion }),
  ).toHaveCount(0);
  await expectHeroIntact(page);
});

test("the pause control stops and resumes ambient motion", async ({ page }) => {
  await page.goto("/es");
  await waitForWebGL(page);
  const pause = page.getByRole("button", { name: es.Home.pauseMotion });
  await expect(pause).toBeVisible();
  const size = await pause.boundingBox();
  expect(size?.width).toBeGreaterThanOrEqual(44);
  expect(size?.height).toBeGreaterThanOrEqual(44);

  await pause.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(core)).toHaveAttribute("data-motion", "paused");
  const resume = page.getByRole("button", { name: es.Home.resumeMotion });
  await expect(resume).toBeFocused();
  await resume.click();
  await expect(page.locator(core)).toHaveAttribute("data-motion", "full");
});

test("theme and locale changes keep a single live scene without errors", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await waitForWebGL(page);

  await page.getByRole("button", { name: es.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.locator(core)).toHaveAttribute("data-render-mode", "webgl");

  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: es.Locale.en })
    .click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await waitForWebGL(page);
  await expectHeroIntact(page, "en");

  await page.getByRole("button", { name: en.Theme.switchToDark }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator(core)).toHaveAttribute("data-render-mode", "webgl");
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(errors()).toEqual([]);
});

test("client navigation away and back does not accumulate canvases", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await waitForWebGL(page);

  for (let round = 0; round < 2; round += 1) {
    await page
      .locator("[data-hero]")
      .getByRole("link", { name: es.Home.letsTalk })
      .click();
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/es\/?$/);
    await waitForWebGL(page);
    await expect(page.locator("canvas")).toHaveCount(1);
  }
  expect(errors()).toEqual([]);
});

test("the mobile menu sits above the core visual", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es");
  await expect(page.locator(core)).not.toHaveAttribute(
    "data-quality",
    "pending",
  );
  await page.getByRole("button", { name: es.Nav.openMenu }).click();
  await expect(page.locator("[data-mobile-menu]")).toBeVisible();

  const covered = await page.evaluate(() => {
    const menu = document.querySelector("[data-mobile-menu]");
    const visual = document.querySelector("[data-engineering-core]");
    if (!menu || !visual) {
      return null;
    }
    const rect = visual.getBoundingClientRect();
    const top = Math.max(rect.top, 0);
    const bottom = Math.min(rect.bottom, window.innerHeight);
    const hit = document.elementFromPoint(
      rect.left + rect.width / 2,
      top + (bottom - top) / 2,
    );
    return { inView: bottom > top, covered: menu.contains(hit) };
  });
  expect(covered).toEqual({ inView: true, covered: true });
});

test("the core never causes horizontal overflow", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/es");
    await expect(page.locator(core)).not.toHaveAttribute(
      "data-quality",
      "pending",
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1,
    );
    expect(overflow, `overflow at ${width}px`).toBe(false);
  }
});
