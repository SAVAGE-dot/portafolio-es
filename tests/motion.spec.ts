import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const root = "[data-motion-root]";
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

async function sceneReady(page: Page) {
  await expect(page.locator(root)).toHaveAttribute(
    "data-motion-scene",
    "active",
    { timeout: 15_000 },
  );
}

/**
 * Waits until a smooth anchor scroll has come to rest. A second anchor
 * activated while the first is still animating can be dropped by Chromium on a
 * saturated machine, which is a browser race and not what the test asserts.
 */
async function scrollSettled(page: Page) {
  let last = -1;
  let steady = 0;
  await expect
    .poll(
      async () => {
        const y = await page.evaluate(() => Math.round(window.scrollY));
        steady = y === last ? steady + 1 : 0;
        last = y;
        return steady;
      },
      { intervals: [120], timeout: 15_000 },
    )
    .toBeGreaterThanOrEqual(3);
}

async function triggerCount(page: Page) {
  return Number(await page.locator(root).getAttribute("data-motion-triggers"));
}

async function countDraws(page: Page) {
  await page.addInitScript(() => {
    const counter = { draws: 0 };
    Object.assign(window, { __draws: counter });
    for (const proto of [
      window.WebGLRenderingContext?.prototype,
      window.WebGL2RenderingContext?.prototype,
    ]) {
      if (!proto) continue;
      for (const name of ["drawElements", "drawArrays"] as const) {
        const original = proto[name] as (...args: unknown[]) => unknown;
        Object.defineProperty(proto, name, {
          configurable: true,
          value(this: unknown, ...args: unknown[]) {
            counter.draws += 1;
            return Reflect.apply(original, this, args);
          },
        });
      }
    }
  });
}

function draws(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __draws: { draws: number } }).__draws.draws,
  );
}

async function settledDraws(page: Page) {
  let previous = -1;
  await expect
    .poll(
      async () => {
        const current = await draws(page);
        const stable = current === previous;
        previous = current;
        return stable;
      },
      { intervals: [400, 400, 400, 600, 800] },
    )
    .toBe(true);
  return previous;
}

test("scroll scene starts on the homepage and reveals chapters on scroll", async ({
  page,
}) => {
  await page.goto("/es");
  await sceneReady(page);
  const entry = page.locator("[data-experience-entry]").first();
  expect(await entry.evaluate((node) => getComputedStyle(node).opacity)).toBe(
    "0",
  );
  await entry.scrollIntoViewIfNeeded();
  await expect(entry).toHaveCSS("opacity", "1");
  await expect(entry).toBeInViewport();
  expect(await triggerCount(page)).toBeGreaterThan(0);
});

test("content is complete and visible without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/es");
  await expect(
    page.getByRole("heading", { level: 2, name: es.Experience.title }),
  ).toBeVisible();
  const hidden = await page.evaluate(
    () =>
      Array.from(
        document.querySelectorAll(
          "[data-experience-entry],[data-impact-card],[data-work-card],[data-service],[data-skill-group],[data-chapter-heading]",
        ),
      ).filter((node) => getComputedStyle(node).opacity !== "1").length,
  );
  expect(hidden).toBe(0);
  await expect(
    page.getByText(es.Experience["grupo-kong"].helpDesk),
  ).toBeVisible();
  await context.close();
});

test("reduced motion skips the scroll scene and keeps every chapter static", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  await expect(page.locator(core)).toHaveAttribute("data-motion", "reduced");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.locator(root)).not.toHaveAttribute("data-motion-scene");
  const styled = await page.evaluate(
    () =>
      Array.from(
        document.querySelectorAll(
          "[data-experience-entry],[data-impact-card],[data-work-card],[data-service],[data-chapter-heading]",
        ),
      ).filter(
        (node) =>
          node instanceof HTMLElement &&
          (node.style.transform !== "" || node.style.opacity !== ""),
      ).length,
  );
  expect(styled).toBe(0);
  const scripts = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .some((entry) => /gsap|ScrollTrigger/i.test(entry.name)),
  );
  expect(scripts).toBe(false);
});

test("switching reduced motion on at runtime restores the static page", async ({
  page,
}) => {
  await page.goto("/es");
  await sceneReady(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(root)).not.toHaveAttribute("data-motion-scene");
  const entry = page.locator("[data-experience-entry]").first();
  await expect(entry).toHaveCSS("opacity", "1");
});

test("a paused core stays still while the page scrolls", async ({ page }) => {
  await countDraws(page);
  await page.goto("/es");
  await expect(page.locator(core)).toHaveAttribute(
    "data-render-mode",
    "webgl",
    { timeout: 20_000 },
  );
  await sceneReady(page);
  await page.getByRole("button", { name: es.Home.pauseMotion }).click();
  await expect(page.locator(core)).toHaveAttribute("data-motion", "paused");
  const before = await settledDraws(page);
  await page.mouse.wheel(0, 320);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
  const after = await settledDraws(page);
  expect(after).toBe(before);
});

test("navigation away and back leaves one scene, one canvas, and no stale triggers", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await sceneReady(page);
  const initial = await triggerCount(page);

  for (let round = 0; round < 2; round += 1) {
    await page
      .locator("[data-hero]")
      .getByRole("link", { name: es.Home.letsTalk })
      .click();
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expect(page.locator(root)).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/es\/?$/);
    await sceneReady(page);
    await expect(page.locator(root)).toHaveCount(1);
    await expect(page.locator(core)).not.toHaveAttribute(
      "data-quality",
      "pending",
    );
    const quality = await page.locator(core).getAttribute("data-quality");
    await expect(page.locator(`${core} canvas`)).toHaveCount(
      quality === "static" ? 0 : 1,
    );
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);
    expect(await triggerCount(page)).toBe(initial);
  }

  await page.goForward();
  await expect(page).toHaveURL(/\/es\/contact\/?$/);
  expect(errors()).toEqual([]);
});

test("the chapter index jumps to real anchors and tracks the current chapter", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  await sceneReady(page);
  const index = page.getByRole("navigation", { name: es.Chapters.label });
  await expect(index).toBeVisible();
  await expect(index.getByRole("link")).toHaveCount(8);

  await index
    .getByRole("link", { name: new RegExp(es.Experience.chapter) })
    .click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(page.locator("#experience")).toBeInViewport();
  await scrollSettled(page);
  await expect(
    index.getByRole("link", { name: new RegExp(es.Experience.chapter) }),
  ).toHaveAttribute("aria-current", "location");

  await index
    .getByRole("link", { name: new RegExp(es.Impact.chapter) })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#impact$/);
  await expect(page.locator("#impact")).toBeInViewport();

  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(index).toBeHidden();
});

test("returning from a case study restores the homepage scroll position", async ({
  page,
}) => {
  await page.goto("/es");
  await sceneReady(page);
  const link = page
    .locator("#experience")
    .getByRole("link", { name: es.Cases["ecommerce-platforms"].title });
  await link.scrollIntoViewIfNeeded();
  const scrolled = await page.evaluate(() => window.scrollY);
  expect(scrolled).toBeGreaterThan(1000);
  await link.click();
  await expect(page).toHaveURL(/ecommerce-platforms\/?$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/es\/?$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(scrolled * 0.6);
  await expect(link).toBeVisible();
  await expect(page.locator("[data-experience-entry]").last()).toHaveCSS(
    "opacity",
    "1",
  );
});

test("theme changes before and after the scene keep content and one canvas", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await page.getByRole("button", { name: es.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await sceneReady(page);
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-skill-group]").first()).toHaveCSS(
    "opacity",
    "1",
  );
  await page.getByRole("button", { name: es.Theme.switchToDark }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator(root)).toHaveAttribute(
    "data-motion-scene",
    "active",
  );
  expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);
  expect(errors()).toEqual([]);
});

test("a locale change remounts the scene once", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await sceneReady(page);
  const initial = await triggerCount(page);
  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: es.Locale.en })
    .click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.getByText(en.Home.headlineLead)).toBeVisible();
  await sceneReady(page);
  await expect(page.locator(root)).toHaveCount(1);
  expect(await triggerCount(page)).toBe(initial);
  expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);
  expect(errors()).toEqual([]);
});

test("the context released on unmount never demotes the next core", async ({
  page,
}) => {
  const errors = collectErrors(page);
  const webgl = () =>
    expect(page.locator(core)).toHaveAttribute("data-render-mode", "webgl", {
      timeout: 20_000,
    });
  await page.goto("/es");
  await webgl();
  await page
    .locator("[data-hero]")
    .getByRole("link", { name: es.Home.letsTalk })
    .click();
  await expect(page).toHaveURL(/\/es\/contact\/?$/);
  await page.goBack();
  await webgl();
  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: es.Locale.en })
    .click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await webgl();
  await expect(page.locator(core)).not.toHaveAttribute(
    "data-quality",
    "static",
  );
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(errors()).toEqual([]);
});

test("without WebGL the scroll scene still runs and reveals content", async ({
  page,
}) => {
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
  await page.goto("/es");
  await expect(page.locator(core)).toHaveAttribute("data-quality", "static");
  await sceneReady(page);
  const card = page.locator("[data-work-card]").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveCSS("opacity", "1");
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("routes without a scroll scene never load GSAP", async ({ page }) => {
  await page.goto("/es/projects");
  await page.goto("/es/contact");
  const loaded = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((entry) => entry.name.endsWith(".js"))
      .map((entry) => entry.name),
  );
  const sources = await Promise.all(
    loaded.map((url) =>
      page.evaluate(async (target) => (await fetch(target)).text(), url),
    ),
  );
  expect(sources.some((source) => source.includes("ScrollTrigger"))).toBe(
    false,
  );
});

test("homepage scrolls end to end without application errors", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/es");
  await sceneReady(page);
  for (const id of [
    "impact",
    "about",
    "work",
    "experience",
    "skills",
    "services",
    "contact",
  ]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  }
  await expect(page.locator("[data-service]").last()).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("[data-hero]")).toBeInViewport();
  expect(errors()).toEqual([]);
});
