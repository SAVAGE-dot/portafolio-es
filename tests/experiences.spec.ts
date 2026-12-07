import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const locales = [
  ["es", es],
  ["en", en],
] as const;

const builtBrands = [
  { slug: "auren", brand: "AUREN" },
  { slug: "nora", brand: "NŌRA" },
  { slug: "voltage", brand: "VOLTAGE" },
  { slug: "orbit", brand: "ORBIT" },
  { slug: "origen", brand: "ORIGEN" },
  { slug: "wander", brand: "WANDER" },
  { slug: "elevate", brand: "ELEVATE" },
  { slug: "ark", brand: "ARK" },
  { slug: "monograph", brand: "MONOGRAPH" },
  { slug: "aether", brand: "AETHER" },
  { slug: "nexlog", brand: "NEXLOG" },
  { slug: "pulse", brand: "PULSE" },
] as const;

function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null
      ? keys(child as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

test("Experiences and every showcase namespace have the same keys in both languages", () => {
  expect(keys(es.Experiences).sort()).toEqual(keys(en.Experiences).sort());
  expect(keys(es.Auren).sort()).toEqual(keys(en.Auren).sort());
  expect(keys(es.Nora).sort()).toEqual(keys(en.Nora).sort());
  expect(keys(es.Voltage).sort()).toEqual(keys(en.Voltage).sort());
  expect(keys(es.Orbit).sort()).toEqual(keys(en.Orbit).sort());
  expect(keys(es.Origen).sort()).toEqual(keys(en.Origen).sort());
  expect(keys(es.Wander).sort()).toEqual(keys(en.Wander).sort());
  expect(keys(es.Elevate).sort()).toEqual(keys(en.Elevate).sort());
  expect(keys(es.Ark).sort()).toEqual(keys(en.Ark).sort());
  expect(keys(es.Monograph).sort()).toEqual(keys(en.Monograph).sort());
  expect(keys(es.Aether).sort()).toEqual(keys(en.Aether).sort());
  expect(keys(es.Nexlog).sort()).toEqual(keys(en.Nexlog).sort());
  expect(keys(es.Pulse).sort()).toEqual(keys(en.Pulse).sort());
});

test("gallery lists only the built experiences, with working links, in both languages", async ({
  page,
  request,
}) => {
  for (const [locale, messages] of locales) {
    await page.goto(`/${locale}/experiences`);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: messages.Experiences.title,
      }),
    ).toBeVisible();
    await expect(page.getByText(messages.Experiences.scope)).toBeVisible();

    const cards = page.locator("[data-experience]");
    await expect(cards).toHaveCount(builtBrands.length);

    for (const { slug, brand } of builtBrands) {
      const card = page.locator(`[data-experience="${slug}"]`);
      await expect(
        card.getByRole("heading", { level: 2, name: brand }),
      ).toBeVisible();
      await expect(
        card.getByText(messages.Experiences.items[slug].artDirection),
      ).toBeVisible();
      await expect(
        card.getByText("CSS Modules", { exact: true }),
      ).toBeVisible();
      await expect(
        card.getByRole("link", {
          name: new RegExp(messages.Experiences.card.viewProject),
        }),
      ).toHaveAttribute("href", `/${locale}/experiences/${slug}`);
      await expect(
        card.getByRole("link", {
          name: new RegExp(messages.Experiences.card.openSite),
        }),
      ).toHaveAttribute("href", `/${locale}/showcase/${slug}`);
    }

    for (const link of await page.locator("main a[href^='/']").all()) {
      const href = await link.getAttribute("href");
      if (href) {
        const response = await request.get(href.split("#")[0]);
        expect(response.status(), href).toBe(200);
      }
    }
  }
});

test("gallery shows the four portfolio categories and marks the current one", async ({
  page,
}) => {
  await page.goto("/es/experiences");
  const rail = page.getByRole("navigation", {
    name: es.Experiences.categories.label,
  });
  await expect(rail.locator("li")).toHaveCount(4);
  await expect(rail.locator("[aria-current='page']")).toHaveText(
    es.Experiences.categories.experiences,
  );
  await rail
    .getByRole("link", { name: es.Experiences.categories.independent })
    .click();
  await expect(page).toHaveURL(/\/es\/projects#projects-independent$/);
});

test("gallery filters by industry and visual style", async ({ page }) => {
  await page.goto("/es/experiences");
  const industries = page.getByRole("group", {
    name: es.Experiences.filters.industryLabel,
  });
  const styles = page.getByRole("group", {
    name: es.Experiences.filters.styleLabel,
  });
  await expect(industries.getByRole("button")).toHaveCount(13);
  await expect(styles.getByRole("button")).toHaveCount(11);

  const all = industries.getByRole("button", {
    name: es.Experiences.filters.allIndustries,
  });
  await expect(all).toHaveAttribute("aria-pressed", "true");

  const architecture = industries.getByRole("button", {
    name: es.Experiences.industries.architecture,
  });
  await architecture.click();
  await expect(architecture).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-experience]")).toHaveCount(1);
  await expect(page.locator("[data-experience='auren']")).toBeVisible();

  const editorial = styles.getByRole("button", {
    name: es.Experiences.styles.editorial,
  });
  await editorial.click();
  await expect(editorial).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-experience]")).toHaveCount(1);

  await industries
    .getByRole("button", { name: es.Experiences.filters.allIndustries })
    .click();
  await styles
    .getByRole("button", { name: es.Experiences.styles.cinematic })
    .click();
  await expect(page.locator("[data-experience]")).toHaveCount(2);
  await expect(page.locator("[data-experience='voltage']")).toBeVisible();
  await expect(page.locator("[data-experience='wander']")).toBeVisible();

  await styles
    .getByRole("button", { name: es.Experiences.filters.allStyles })
    .click();
  await industries
    .getByRole("button", { name: es.Experiences.industries.saas })
    .click();
  await expect(page.locator("[data-experience]")).toHaveCount(1);
  await expect(page.locator("[data-experience='orbit']")).toBeVisible();
});

test("navigation links the collection without disturbing existing items", async ({
  page,
}) => {
  await page.goto("/en");
  const nav = page.getByRole("navigation", { name: en.Nav.primary });
  await expect(nav.getByRole("link")).toHaveText([
    en.Nav.work,
    en.Nav.experiences,
    en.Nav.about,
    en.Nav.experience,
  ]);
  await nav
    .getByRole("link", { name: en.Nav.experiences, exact: true })
    .click();
  await expect(page).toHaveURL(/\/en\/experiences$/);
  await expect(
    page.getByRole("heading", { level: 1, name: en.Experiences.title }),
  ).toBeVisible();
});

test("creative case documents the art direction and the fictional nature", async ({
  page,
}) => {
  for (const [locale, messages] of locales) {
    await page.goto(`/${locale}/experiences/auren`);
    await expect(
      page.getByRole("heading", { level: 1, name: "AUREN" }),
    ).toBeVisible();
    await expect(
      page.getByText(messages.Experiences.items.auren.brief),
    ).toBeVisible();
    await expect(page.locator("main").getByText("#9A4524")).toBeVisible();
    await expect(page.getByText("Instrument Serif")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: messages.Experiences.case.interactionsTitle,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(messages.Experiences.case.natureBody),
    ).toBeVisible();
    await expect(
      page
        .getByRole("main")
        .getByRole("link", { name: messages.Experiences.case.openSite }),
    ).toHaveAttribute("href", `/${locale}/showcase/auren`);
    await expect(
      page.getByRole("link", { name: messages.Experiences.case.back }),
    ).toHaveAttribute("href", `/${locale}/experiences`);
  }
});

test("unknown experiences and showcases return 404", async ({ request }) => {
  for (const path of [
    "/es/experiences/no-existe",
    "/en/experiences/missing",
    "/es/showcase/no-existe",
    "/en/showcase/missing",
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});

test("showcase metadata is localized with language alternates", async ({
  page,
}) => {
  for (const [locale, messages] of locales) {
    await page.goto(`/${locale}/showcase/auren`);
    await expect(page).toHaveTitle(
      `AUREN · ${messages.Experiences.items.auren.tagline}`,
    );
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
      "href",
      new RegExp(`/${locale}/showcase/auren$`),
    );
    await expect(
      page.locator("link[rel='alternate'][hreflang='es']"),
    ).toHaveAttribute("href", /\/es\/showcase\/auren$/);
    await expect(
      page.locator("link[rel='alternate'][hreflang='en']"),
    ).toHaveAttribute("href", /\/en\/showcase\/auren$/);
    await expect(page.locator("h1")).toHaveCount(1);
  }
});

test("showcase does not inherit the portfolio shell, theme, fonts, or scene", async ({
  page,
}) => {
  await page.goto("/es/showcase/auren");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await expect(page.locator("html")).not.toHaveClass(/dark|light/);
  await expect(
    page.getByRole("button", { name: es.Theme.switchToLight }),
  ).toHaveCount(0);
  await expect(page.getByText(es.Footer.title)).toHaveCount(0);
  await expect(page.getByText(es.Nav.contact, { exact: true })).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("[data-chapter-heading]")).toHaveCount(0);

  const styles = await page.evaluate(() => {
    const heading = document.querySelector("h1");
    const root = document.querySelector("[data-brand='auren']");
    return {
      headingFont: heading ? getComputedStyle(heading).fontFamily : "",
      background: root ? getComputedStyle(root).backgroundColor : "",
      bodyMargin: getComputedStyle(document.body).margin,
      sheets: Array.from(document.styleSheets).length,
    };
  });
  expect(styles.headingFont).toMatch(/Instrument/);
  expect(styles.background).toBe("rgb(239, 235, 227)");
  expect(styles.bodyMargin).toBe("0px");
});

test("portfolio pages do not load AUREN fonts or styles", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/es/experiences");
  await page.goto("/es/experiences/auren");
  const sheets = await page.evaluate(() =>
    Array.from(document.querySelectorAll("link[rel='stylesheet']")).map(
      (link) => link.getAttribute("href") ?? "",
    ),
  );
  expect(sheets.length).toBeGreaterThan(0);
  const html = await page.content();
  expect(html).not.toContain("auren-display");
  expect(html).not.toContain("auren-text");
  expect(requests.filter((url) => /auren.*\.(woff2|css)/i.test(url))).toEqual(
    [],
  );
});

test("showcase hero, anchors, and language switch work", async ({ page }) => {
  await page.goto("/es/showcase/auren");
  const nav = page.getByRole("navigation", { name: es.Auren.nav.label });
  await nav.getByRole("link", { name: es.Auren.nav.contact }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact")).toBeInViewport();

  const language = page.getByRole("navigation", {
    name: es.Auren.nav.language,
  });
  await expect(language.getByRole("link", { name: "ES" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await language.getByRole("link", { name: "EN" }).click();
  await expect(page).toHaveURL(/\/en\/showcase\/auren$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Architecture measured by",
  );
});

test("project explorer filters by typology and updates the detail", async ({
  page,
}) => {
  await page.goto("/es/showcase/auren");
  const grid = page.locator("[data-project-grid]");
  await expect(grid.locator("[data-project]")).toHaveCount(6);

  const filters = page.getByRole("group", {
    name: es.Auren.projects.filterLabel,
  });
  const cultural = filters.getByRole("button", {
    name: es.Auren.projects.typologies.cultural,
  });
  await cultural.click();
  await expect(cultural).toHaveAttribute("aria-pressed", "true");
  await expect(grid.locator("[data-project]")).toHaveCount(2);
  await expect(page.locator("[data-project-detail]")).toHaveAttribute(
    "data-project-detail",
    "pabellon-aire",
  );

  await grid.locator("[data-project='archivo-sur']").click();
  await expect(page.locator("[data-project-detail]")).toHaveAttribute(
    "data-project-detail",
    "archivo-sur",
  );
  await expect(
    page.getByRole("heading", {
      level: 3,
      name: es.Auren.projects.items["archivo-sur"].name,
    }),
  ).toBeVisible();

  await filters
    .getByRole("button", { name: es.Auren.projects.all, exact: true })
    .click();
  await expect(grid.locator("[data-project]")).toHaveCount(6);
});

test("light atelier changes the hour, the material, and the description", async ({
  page,
}) => {
  await page.goto("/en/showcase/auren");
  const figure = page.locator("[data-atelier-figure]");
  await figure.scrollIntoViewIfNeeded();
  const caption = figure.locator("figcaption");
  await expect(caption).toHaveText("Travertine at 10:00");

  const hour = page.getByLabel(en.Auren.atelier.hourLabel);
  await hour.fill("17");
  await expect(caption).toHaveText("Travertine at 17:00");
  await expect(hour).toHaveAttribute("aria-valuetext", "17:00");
  await expect(page.getByText(en.Auren.atelier.light.low)).toBeVisible();

  // The radio is visually hidden, so a visitor picks it through its label.
  await page
    .locator("label", { hasText: en.Auren.atelier.materials.bronze.name })
    .click();
  await expect(
    page.getByRole("radio", { name: en.Auren.atelier.materials.bronze.name }),
  ).toBeChecked();
  await expect(caption).toHaveText("Bronze at 17:00");
  await expect(
    page.getByText(en.Auren.atelier.materials.bronze.note),
  ).toBeVisible();

  const before = await figure
    .locator("[data-sun]")
    .evaluate((node) => node.getAttribute("style"));
  await hour.fill("7");
  const after = await figure
    .locator("[data-sun]")
    .evaluate((node) => node.getAttribute("style"));
  expect(after).not.toBe(before);
});

test("demonstration form states plainly that nothing is sent", async ({
  page,
}) => {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") {
      writes.push(`${request.method()} ${request.url()}`);
    }
  });

  await page.goto("/es/showcase/auren");
  await expect(page.getByText(es.Auren.contact.demoNotice)).toBeVisible();
  await page.getByLabel(es.Auren.contact.name).fill("Ada Prueba");
  await page.getByLabel(es.Auren.contact.email).fill("ada@example.com");
  await page.getByLabel(es.Auren.contact.message).fill("Un solar en ladera.");
  await page.getByRole("button", { name: es.Auren.contact.submit }).click();

  const summary = page.locator("[data-inquiry-summary]");
  await expect(summary).toBeVisible();
  await expect(summary).toContainText(es.Auren.contact.summaryNotice);
  await expect(summary).toContainText("Ada Prueba");
  expect(writes).toEqual([]);

  await summary.getByRole("button", { name: es.Auren.contact.edit }).click();
  await expect(page.locator("[data-inquiry-form]")).toBeVisible();
});

test("showcase is usable on a phone: collapsible menu and no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es/showcase/auren");

  const toggle = page.getByRole("button", { name: es.Auren.nav.open });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("link", { name: es.Auren.nav.process }),
  ).toBeHidden();

  await toggle.click();
  await expect(
    page.getByRole("button", { name: es.Auren.nav.close }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("link", { name: es.Auren.nav.process }),
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await toggle.click();
  await page.getByRole("link", { name: es.Auren.nav.process }).click();
  await expect(page).toHaveURL(/#process$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("showcase content and navigation stay complete without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:3000/es/showcase/auren");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("link", { name: es.Auren.nav.contact }),
  ).toBeVisible();
  await expect(page.locator("[data-hidden]")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: es.Auren.process.title }),
  ).toBeVisible();
  await context.close();
});

test("reduced motion shows everything and removes animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es/showcase/auren");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-hidden]")).toHaveCount(0);
  const animated = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll("[data-layer]")).filter(
        (node) => getComputedStyle(node).animationName !== "none",
      ).length,
  );
  expect(animated).toBe(0);
});

test("below-the-fold sections reveal on scroll", async ({ page }) => {
  await page.goto("/es/showcase/auren");
  await page.waitForFunction(
    () => document.querySelectorAll("[data-hidden]").length > 0,
  );
  const target = page.locator("#process [data-reveal]").last();
  await target.scrollIntoViewIfNeeded();
  await expect(target).not.toHaveAttribute("data-hidden", "");
});

test("light atelier material picker works with the keyboard", async ({
  page,
}) => {
  await page.goto("/en/showcase/auren");
  const caption = page.locator("[data-atelier-figure] figcaption");
  await page
    .getByRole("radio", { name: en.Auren.atelier.materials.travertine.name })
    .focus();
  await page.keyboard.press("ArrowRight");
  await expect(caption).toHaveText("Concrete at 10:00");
  await page.keyboard.press("ArrowRight");
  await expect(caption).toHaveText("Oak at 10:00");
});
