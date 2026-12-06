import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const darkBackground = "rgb(8, 9, 13)";
const lightBackground = "rgb(246, 247, 251)";

async function delayScripts(page: Page) {
  await page.route("**/_next/static/chunks/**", async (route) => {
    if (route.request().resourceType() === "script") {
      await new Promise((resolve) => setTimeout(resolve, 2_500));
    }
    await route.continue();
  });
}

async function storeTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem("theme-seeded")) {
      localStorage.setItem("theme", value);
      sessionStorage.setItem("theme-seeded", "1");
    }
  }, theme);
}

function background(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

test("first paint is dark before hydration without a stored preference", async ({
  page,
}) => {
  await delayScripts(page);
  await page.goto("/es", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("[data-engineering-core]")).toHaveAttribute(
    "data-quality",
    "pending",
  );
  expect(await background(page)).toBe(darkBackground);
});

test("a stored light preference applies before hydration on any route", async ({
  page,
}) => {
  await storeTheme(page, "light");
  await delayScripts(page);
  for (const path of ["/es", "/en/projects/khiputicket", "/es/contact"]) {
    await page.goto(path, { waitUntil: "commit" });
    await expect(page.locator("html")).toHaveClass(/light/);
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    expect(await background(page)).toBe(lightBackground);
  }
});

test("the preference survives reload, back, forward, and a locale change", async ({
  page,
}) => {
  await page.goto("/es");
  await page.getByRole("button", { name: es.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);

  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);

  await page
    .locator("[data-hero]")
    .getByRole("link", { name: es.Home.letsTalk })
    .click();
  await expect(page).toHaveURL(/\/es\/contact\/?$/);
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.goBack();
  await expect(page).toHaveURL(/\/es\/?$/);
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.goForward();
  await expect(page.locator("html")).toHaveClass(/light/);

  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: es.Locale.en })
    .click();
  await expect(page).toHaveURL(/\/en\/contact\/?$/);
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(
    page.getByRole("button", { name: en.Theme.switchToDark }),
  ).toBeVisible();
  expect(await background(page)).toBe(lightBackground);
});

test("client remounts keep the theme script inert and silent", async ({
  page,
}) => {
  const messages: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      messages.push(message.text());
    }
  });
  await page.goto("/es");
  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: es.Locale.en })
    .click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.getByText(en.Home.headlineLead)).toBeVisible();
  const executable = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll("script:not([src])")).filter(
        (script) =>
          script.textContent?.includes("localStorage") &&
          script.getAttribute("type") !== "application/json",
      ).length,
  );
  expect(executable).toBeLessThanOrEqual(1);
  expect(messages.filter((text) => /script/i.test(text))).toEqual([]);
});

test("the theme script is identical on every page, so a hash-based CSP can allow it", async ({
  request,
}) => {
  const hashes = new Set<string>();
  for (const path of ["/es", "/en", "/es/projects", "/en/contact"]) {
    const html = await (await request.get(path)).text();
    const inline = [
      ...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g),
    ]
      .map((match) => match[1] ?? "")
      .filter((source) => source.includes("localStorage"));
    expect(inline, path).toHaveLength(1);
    hashes.add(
      createHash("sha256")
        .update(inline[0] ?? "")
        .digest("base64"),
    );
  }
  expect(hashes.size).toBe(1);
});
