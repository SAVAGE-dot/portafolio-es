import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const editorialCopy = [
  "Technical coordination appears only in the engagements where that was the role, including the Tech Lead work at Castillo de Chancay.",
  "La coordinación técnica aparece solo en los encargos donde ese fue el rol, incluido el trabajo como Tech Lead en Castillo de Chancay.",
  "This section checks typography, color tokens, and theme switching.",
  "Esta sección comprueba la tipografía, los tokens de color y el cambio de tema.",
  "Selected personal work. Public case studies stay limited to material that has been confirmed.",
  "Trabajo personal seleccionado. Los casos públicos se limitan al material confirmado.",
  "Details pending confirmation",
  "Detalle pendiente de confirmación",
  "Public details for this personal project remain unpublished until its scope, status, and results are confirmed.",
  "El detalle público de este proyecto personal permanece sin publicar hasta confirmar su alcance, estado y resultados.",
  "There are no public screenshots, links, or metrics for this project.",
  "No hay capturas, enlaces ni métricas públicas para este proyecto.",
  "A public contact channel will be added once it is approved. This page does not list a phone number, a private email address, or social profiles.",
  "Un canal público de contacto se añadirá cuando esté aprobado. Esta página no publica un teléfono, un correo privado ni perfiles sociales.",
];

test("public pages omit editorial instructions", async ({ page }) => {
  for (const path of ["/es", "/en", "/es/projects/zephyra", "/en/contact"]) {
    await page.goto(path);
    for (const copy of editorialCopy) {
      await expect(page.getByText(copy, { exact: true })).toHaveCount(0);
    }
  }

  await page.goto("/es");
  await expect(
    page.getByText(es.Experience["castillo-de-chancay"].lifecycle),
  ).toBeVisible();
});

test("mobile menu opens, closes with Escape, and restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es");
  const menu = page.getByRole("button", { name: es.Nav.openMenu });
  await menu.focus();
  await page.keyboard.press("Enter");
  const closeMenu = page.getByRole("button", { name: es.Nav.closeMenu });
  await expect(closeMenu).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("navigation", { name: es.Nav.primary }).getByRole("link", {
      name: es.Nav.work,
      exact: true,
    }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
});

test("menu selection from another page reaches the localized homepage anchor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es/contact");
  await page.getByRole("button", { name: es.Nav.openMenu }).click();
  await page
    .getByRole("navigation", { name: es.Nav.primary })
    .getByRole("link", { name: es.Nav.about, exact: true })
    .click();
  await expect(page).toHaveURL(/\/es\/?#about$/);
  await expect(page.locator("#about")).toBeVisible();
  await expect(
    page.getByRole("button", { name: es.Nav.openMenu }),
  ).toHaveAttribute("aria-expanded", "false");
});

test("desktop navigation reaches homepage anchors from project and contact pages", async ({
  page,
}) => {
  await page.goto("/en/projects/zephyra");
  await page
    .getByRole("navigation", { name: en.Nav.primary })
    .getByRole("link", { name: en.Nav.about, exact: true })
    .click();
  await expect(page).toHaveURL(/\/en\/?#about$/);
  await expect(page.locator("#about")).toBeVisible();

  await page.goto("/en/contact");
  await page
    .getByRole("navigation", { name: en.Nav.primary })
    .getByRole("link", { name: en.Nav.experience, exact: true })
    .click();
  await expect(page).toHaveURL(/\/en\/?#experience$/);
  await expect(page.locator("#experience")).toBeVisible();
});

test("language switch keeps the route and query", async ({ page }) => {
  await page.goto("/en/projects?draft=1");
  await page
    .getByRole("navigation", { name: en.Locale.label })
    .getByRole("link", { name: "Español" })
    .click();
  await expect(page).toHaveURL(/\/es\/projects\/?\?draft=1$/);
  const activeLanguage = page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: "Español" });
  await expect(activeLanguage).toHaveText("ES");
  await expect(activeLanguage).toHaveAttribute("aria-current", "true");
});

test("theme preference survives navigation and reload", async ({ page }) => {
  await page.goto("/es");
  await page.getByRole("button", { name: es.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page
    .getByRole("navigation", { name: es.Nav.primary })
    .getByRole("link", { name: es.Nav.work, exact: true })
    .click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.locator("#work")).toBeVisible();
});

test("mobile menu overlay is opaque and covers the hero", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es");

  for (const themeName of ["dark", "light"] as const) {
    if (themeName === "light") {
      await page.getByRole("button", { name: es.Theme.switchToLight }).click();
      await expect(page.locator("html")).toHaveClass(/light/);
    }

    await page.getByRole("button", { name: es.Nav.openMenu }).click();
    const panel = page.locator("[data-mobile-menu]");
    const link = panel.getByRole("link", { name: es.Nav.about, exact: true });
    await expect(panel).toBeVisible();
    await expect(link).toBeVisible();
    await expect(link).toBeEnabled();

    const reading = await page.evaluate(() => {
      const menu = document.querySelector("[data-mobile-menu]");
      const heading = document.querySelector("h1");
      if (!menu || !heading) {
        return null;
      }

      const rect = heading.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + 8, rect.top + 8);
      return {
        background: getComputedStyle(menu).backgroundColor,
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        covered: menu.contains(hit),
        overflow: getComputedStyle(document.documentElement).overflow,
      };
    });

    expect(reading).not.toBeNull();
    expect(reading?.background).toBe(reading?.bodyBackground);
    expect(reading?.background).toMatch(/^rgb\(/);
    expect(reading?.covered).toBe(true);
    expect(reading?.overflow).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: es.Nav.openMenu }),
    ).toBeFocused();
    const restored = await page.evaluate(
      () => getComputedStyle(document.documentElement).overflow,
    );
    expect(restored).not.toBe("hidden");
  }
});

test("reduced motion keeps menu content available", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/es");
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(behavior).toBe("auto");
  await page.getByRole("button", { name: es.Nav.openMenu }).click();
  await expect(
    page.getByRole("navigation", { name: es.Nav.primary }).getByRole("link", {
      name: es.Nav.experience,
      exact: true,
    }),
  ).toBeVisible();
});

test("narrow mobile widths do not overflow horizontally", async ({ page }) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/es");
    const overflows = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1,
    );
    expect(overflows).toBe(false);
  }
});
