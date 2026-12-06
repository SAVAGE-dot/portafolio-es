import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

async function overflows(page: Page) {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  );
}

test("hero renders both languages, the identity, and working calls to action", async ({
  page,
}) => {
  await page.goto("/es");
  await expect(
    page.getByRole("heading", { level: 1, name: "Ernesto Silva" }),
  ).toBeVisible();
  await expect(page.getByText(es.Home.headlineLead)).toBeVisible();
  await expect(page.getByText(es.Home.headlineTail)).toBeVisible();
  await expect(page.getByText(es.Home.summary)).toBeVisible();
  await expect(page.locator("[data-engineering-core]")).toHaveCount(1);
  await expect(page.locator("[data-engineering-core] svg")).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  const hero = page.locator("[data-hero]");
  await hero.getByRole("link", { name: es.Home.exploreWork }).click();
  await expect(page).toHaveURL(/\/es\/?#work$/);
  await expect(page.locator("#work")).toBeVisible();

  await page.goto("/es");
  await hero.getByRole("link", { name: es.Home.letsTalk }).click();
  await expect(page).toHaveURL(/\/es\/contact\/?$/);
  await expect(
    page.getByRole("heading", { level: 1, name: es.Contact.headline }),
  ).toBeVisible();

  await page.goto("/en");
  await expect(page.getByText(en.Home.headlineLead)).toBeVisible();
  await expect(page.getByText(en.Home.headlineTail)).toBeVisible();
  await expect(page.getByText(en.Home.eyebrow).first()).toBeVisible();
  await hero.getByRole("link", { name: en.Home.exploreWork }).click();
  await expect(page).toHaveURL(/\/en\/?#work$/);
});

test("engineering impact keeps each verified metric with its own context", async ({
  page,
}) => {
  await page.goto("/es");
  const impact = page.locator("#impact");
  for (const value of ["500K+", "40%", "10K+", "50K+"]) {
    await expect(impact.getByText(value, { exact: true })).toBeVisible();
  }
  await expect(
    impact.getByText(es.Impact["critical-records"].context, { exact: true }),
  ).toBeVisible();
  await expect(
    impact.getByText(es.Impact["processing-speed"].context, { exact: true }),
  ).toBeVisible();
  await expect(
    impact.getByText(es.Impact["concurrent-users"].context, { exact: true }),
  ).toBeVisible();
  await expect(
    impact.getByText(es.Impact["monthly-transactions"].context, {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText("Peval Group").first()).toBeVisible();
  await expect(page.getByText("Grupo Kong").first()).toBeVisible();

  await page.goto("/en");
  await expect(
    page.getByText(en.Impact["processing-speed"].label),
  ).toBeVisible();
  await expect(
    page.getByText("Software Consultant — Retail and Shopping Centers").first(),
  ).toBeVisible();
});

test("about and experience anchors keep the verified narrative", async ({
  page,
}) => {
  await page.goto("/es");
  await page
    .locator("[data-hero]")
    .getByRole("link", { name: es.Home.scroll })
    .click();
  await expect(page).toHaveURL(/\/es\/?#impact$/);
  await expect(page.locator("#about")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: es.About.headline }),
  ).toBeVisible();
  await expect(page.getByText(es.About.narrative)).toBeVisible();
  await expect(page.getByText("Lectura técnica")).toBeVisible();
  await expect(page.locator("#experience")).toBeVisible();
  await expect(page.getByText("Tech Lead", { exact: true })).toBeVisible();

  await page.goto("/en");
  await expect(
    page.getByRole("heading", { level: 2, name: en.About.headline }),
  ).toBeVisible();
  await expect(
    page.getByText("Lead Full Stack Developer", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(".NET Backend Developer", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Full Stack Developer", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(en.Languages.technicalReading)).toBeVisible();
});

test("homepage copy stays on one headline line and inside the viewport", async ({
  page,
}) => {
  for (const locale of ["es", "en"] as const) {
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${locale}`);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      expect(await overflows(page)).toBe(false);
      const lines = await page
        .locator("[data-hero-headline] span")
        .evaluateAll((elements) =>
          elements.map((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const tops = Array.from(range.getClientRects(), (rect) =>
              Math.round(rect.top),
            );
            return new Set(tops).size;
          }),
        );
      expect(lines, `${locale} at ${width}px`).toEqual([1, 1]);
    }
  }
});

test("reduced motion keeps hero content visible without a running core", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  await expect(page.getByText(es.Home.headlineLead)).toBeVisible();
  await expect(page.locator("[data-engineering-core]")).toHaveAttribute(
    "data-motion",
    "reduced",
  );
  const motion = await page
    .locator("[data-engineering-core]")
    .evaluate((element) => {
      const orbit = element.querySelector(".core-orbit");
      const orbitStyle = orbit ? getComputedStyle(orbit) : null;
      return {
        motion: element.getAttribute("data-motion"),
        visible: element.getAttribute("data-visible"),
        opacity: getComputedStyle(element).opacity,
        playState: orbitStyle?.animationPlayState ?? "none",
      };
    });
  expect(motion.motion).toBe("reduced");
  expect(motion.visible).not.toBe("true");
  expect(motion.opacity).toBe("1");
  expect(motion.playState).not.toBe("running");
});

test("homepage does not emit application errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  await page.goto("/es");
  await page.goto("/en");
  await page.getByRole("button", { name: en.Theme.switchToLight }).click();

  const relevant = errors.filter(
    (entry) => !entry.includes("favicon") && !entry.includes("data-cursor-ref"),
  );
  expect(relevant).toEqual([]);
});
