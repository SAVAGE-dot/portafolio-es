import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const independent = [
  { slug: "kipukitchen", name: "KipuKitchen" },
  { slug: "khiputicket", name: "KhipuTicket" },
] as const;

test("Grupo Kong links the intranet and Help Desk next to its e-commerce work", async ({
  page,
}) => {
  for (const [locale, messages] of [
    ["es", es],
    ["en", en],
  ] as const) {
    await page.goto(`/${locale}`);
    const kong = page
      .locator("[data-experience-entry]")
      .filter({ hasText: "Grupo Kong" });
    await expect(kong).toHaveCount(1);
    for (const key of [
      "ecommerce",
      "transactions",
      "payments",
      "conversion",
      "docker",
      "deployments",
      "intranet",
      "helpDesk",
    ] as const) {
      await expect(
        kong.getByText(messages.Experience["grupo-kong"][key], { exact: true }),
      ).toBeAttached();
    }
    await expect(kong).toContainText("Vue.js");
    for (const slug of [
      "ecommerce-platforms",
      "corporate-intranet",
      "enterprise-help-desk",
    ] as const) {
      await expect(
        kong.getByRole("link", { name: messages.Cases[slug].title }),
      ).toHaveAttribute("href", `/${locale}/projects/${slug}`);
    }
  }
});

test("e-commerce keeps its own stack and results apart from the Kong systems", async ({
  page,
}) => {
  const stack = page.locator("section[aria-labelledby='case-stack'] li");

  await page.goto("/en/projects/ecommerce-platforms");
  await expect(stack).toHaveText(["PHP", "Laravel", "Docker"]);
  await expect(page.getByText("50K+", { exact: true })).toBeVisible();

  for (const slug of ["corporate-intranet", "enterprise-help-desk"]) {
    await page.goto(`/en/projects/${slug}`);
    await expect(stack).toHaveText(["Laravel", "Vue.js"]);
    await expect(
      page.locator("section[aria-labelledby='case-outcomes']"),
    ).toHaveCount(0);
    for (const metric of ["50K+", "12%", "30%"]) {
      await expect(page.getByText(metric, { exact: true })).toHaveCount(0);
    }
  }
});

test("experience keeps chronological order and every role", async ({
  page,
}) => {
  await page.goto("/en");
  const organizations = await page
    .locator("[data-experience-entry] h3")
    .allTextContents();
  expect(organizations).toEqual([
    "Castillo de Chancay",
    "Software Consultant — Retail and Shopping Centers",
    "Peval Group",
    "Grupo Kong",
  ]);
  await expect(
    page
      .locator("[data-experience-entry]")
      .filter({ hasText: "Castillo de Chancay" }),
  ).toContainText(en.Experience["castillo-de-chancay"].documents);
  await expect(
    page
      .locator("[data-experience-entry]")
      .filter({ hasText: "Retail and Shopping Centers" }),
  ).toContainText(en.Experience["retail-consulting"].android);
});

test("independent products have their own pages without unverified material", async ({
  page,
}) => {
  for (const product of independent) {
    for (const locale of ["es", "en"] as const) {
      await page.goto(`/${locale}/projects/${product.slug}`);
      const messages = locale === "es" ? es : en;
      const copy = messages.Products[product.slug];
      await expect(
        page.getByRole("heading", { level: 1, name: product.name }),
      ).toBeVisible();
      await expect(
        page.getByText(copy.type, { exact: true }).first(),
      ).toBeVisible();
      await expect(page.getByText(copy.summary)).toBeVisible();
      await expect(page.getByText(copy.identity)).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(product.name));
      await expect(page.locator("a[href^='http']")).toHaveCount(0);
      await expect(page.locator("img")).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText(/[™®©]/);
      await expect(
        page.getByRole("link", { name: messages.Projects.back }),
      ).toBeVisible();
    }
  }
});

test("project filters separate professional, independent, and personal work", async ({
  page,
}) => {
  await page.goto("/es/projects");
  const filters = page.getByRole("group", { name: es.Projects.filterLabel });
  const erp = page.getByRole("link", {
    name: new RegExp(es.Cases["enterprise-erp"].title),
  });
  const intranet = page.getByRole("link", {
    name: new RegExp(es.Cases["corporate-intranet"].title),
  });
  const kipu = page.getByRole("link", { name: /KipuKitchen/ });
  const khipu = page.getByRole("link", { name: /KhipuTicket/ });
  const zephyra = page.getByRole("link", { name: /ZEPHYRA/ });

  await expect(filters.getByRole("button")).toHaveCount(4);
  for (const link of [erp, intranet, kipu, khipu, zephyra]) {
    await expect(link).toBeVisible();
  }

  await filters
    .getByRole("button", { name: es.Projects.filterIndependent })
    .click();
  await expect(
    filters.getByRole("button", { name: es.Projects.filterIndependent }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(kipu).toBeVisible();
  await expect(khipu).toBeVisible();
  await expect(erp).toBeHidden();
  await expect(zephyra).toBeHidden();

  await filters
    .getByRole("button", { name: es.Projects.filterProfessional })
    .click();
  await expect(erp).toBeVisible();
  await expect(intranet).toBeVisible();
  await expect(kipu).toBeHidden();
  await expect(zephyra).toBeHidden();

  await filters
    .getByRole("button", { name: es.Projects.filterPersonal })
    .click();
  await expect(zephyra).toBeVisible();
  await expect(erp).toBeHidden();
  await expect(khipu).toBeHidden();

  await filters.getByRole("button", { name: es.Projects.filterAll }).focus();
  await page.keyboard.press("Enter");
  await expect(
    filters.getByRole("button", { name: es.Projects.filterAll }),
  ).toHaveAttribute("aria-pressed", "true");
  for (const link of [erp, intranet, kipu, khipu, zephyra]) {
    await expect(link).toBeVisible();
  }
});

test("selected work leads with two products, then a curated professional showcase", async ({
  page,
}) => {
  await page.goto("/en");
  const work = page.locator("#work");
  await expect(work.locator("[data-work-card]")).toHaveCount(5);
  await expect(work.locator("[data-work-flagship]")).toHaveCount(2);

  const products = work.getByRole("region", {
    name: en.SelectedWork.independentHeading,
  });
  await expect(products.getByRole("link")).toHaveCount(2);
  await expect(products.getByRole("heading", { level: 4 })).toHaveText([
    "KipuKitchen",
    "KhipuTicket",
  ]);

  const professional = work.getByRole("region", {
    name: en.SelectedWork.professionalHeading,
  });
  await expect(professional.getByRole("heading", { level: 4 })).toHaveText([
    en.Cases["enterprise-erp"].title,
    en.Cases["document-management"].title,
    en.Cases["legacy-modernization"].title,
  ]);

  const more = work.getByRole("region", { name: en.SelectedWork.moreHeading });
  const rows = more.locator("[data-work-row] a");
  await expect(rows).toHaveCount(6);
  const hrefs = await rows.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(hrefs).toEqual([
    "/en/projects/corporate-intranet",
    "/en/projects/enterprise-help-desk",
    "/en/projects/pos-billing",
    "/en/projects/ecommerce-platforms",
    "/en/projects/zephyra",
    "/en/projects/arm",
  ]);
  await expect(
    work.getByRole("link", { name: en.SelectedWork.viewAll }),
  ).toHaveAttribute("href", "/en/projects");

  await products.getByRole("link", { name: /KipuKitchen/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/kipukitchen\/?$/);
});

test("projects and homepage stay inside representative viewports", async ({
  page,
}) => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/es", "/en/projects"]) {
      await page.goto(path);
      const overflows = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1,
      );
      expect(overflows, `${path} at ${width}px`).toBe(false);
    }
  }
});
