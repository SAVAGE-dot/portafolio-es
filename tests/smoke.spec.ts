import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

function catalogKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    catalogKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

test("locale catalogs expose the same keys", () => {
  expect(catalogKeys(es).sort()).toEqual(catalogKeys(en).sort());
});

test("root negotiates Spanish from the language header", async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: "es-PE" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/es\/?$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Ernesto Silva" }),
  ).toBeVisible();
  await expect(page.getByText(es.Home.summary)).toBeVisible();
  await context.close();
});

test("root negotiates English from the language header", async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.getByText(en.Home.eyebrow).first()).toBeVisible();
  await expect(page.getByText("Tech Lead", { exact: true })).toBeVisible();
  await context.close();
});

test("language switch preserves the projects route", async ({ page }) => {
  await page.goto("/en/projects");
  await page
    .getByRole("navigation", { name: en.Locale.label })
    .getByRole("link", {
      name: "Español",
    })
    .click();
  await expect(page).toHaveURL(/\/es\/projects\/?$/);
  await expect(
    page.getByRole("heading", { level: 1, name: es.Projects.title }),
  ).toBeVisible();
});

test("theme switch updates the document class and colors", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const darkBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(darkBackground).toBe("rgb(8, 9, 13)");

  await page.getByRole("button", { name: es.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(lightBackground).toBe("rgb(246, 247, 251)");
});

test("contact page does not publish private channels", async ({ page }) => {
  await page.goto("/es/contact");
  await expect(
    page.getByRole("heading", { level: 1, name: es.Contact.headline }),
  ).toBeVisible();
  await expect(page.locator("a[href^='mailto:']")).toHaveCount(0);
  await expect(page.locator("a[href^='tel:']")).toHaveCount(0);
  await expect(page.locator("a[href^='http']")).toHaveCount(0);
});

test("unverified project pages stay free of external material", async ({
  page,
}) => {
  await page.goto("/en/projects/zephyra");
  await expect(
    page.getByRole("heading", { level: 1, name: "ZEPHYRA" }),
  ).toBeVisible();
  await expect(page.getByText(en.Projects.summary)).toBeVisible();
  await expect(page.locator("a[href^='http']")).toHaveCount(0);
  await expect(page.locator("img")).toHaveCount(0);
});

test("unknown project slug renders the localized not-found page", async ({
  page,
}) => {
  const response = await page.goto("/es/projects/unknown-project");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: es.NotFound.title }),
  ).toBeVisible();
});

test("unknown routes render a localized not-found page", async ({ page }) => {
  const response = await page.goto("/en/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: en.NotFound.title }),
  ).toBeVisible();
});

test("foundation layout stays within the mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es");
  const overflows = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  );
  expect(overflows).toBe(false);
  await page.getByRole("button", { name: es.Nav.openMenu }).click();
  await expect(
    page.getByRole("navigation", { name: es.Nav.primary }).getByRole("link", {
      name: es.Nav.work,
      exact: true,
    }),
  ).toBeVisible();
});
