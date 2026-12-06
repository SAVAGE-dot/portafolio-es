import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const caseStudies = [
  {
    slug: "enterprise-erp",
    esTitle: es.Cases["enterprise-erp"].title,
    enTitle: en.Cases["enterprise-erp"].title,
    organization: "Castillo de Chancay",
  },
  {
    slug: "document-management",
    esTitle: es.Cases["document-management"].title,
    enTitle: en.Cases["document-management"].title,
    organization: "Peval Group",
    metric: "500K+",
  },
  {
    slug: "legacy-modernization",
    esTitle: es.Cases["legacy-modernization"].title,
    enTitle: en.Cases["legacy-modernization"].title,
    organization: "Software Consultant — Retail and Shopping Centers",
    metric: "40%",
  },
  {
    slug: "corporate-intranet",
    esTitle: es.Cases["corporate-intranet"].title,
    enTitle: en.Cases["corporate-intranet"].title,
    organization: "Grupo Kong",
  },
  {
    slug: "enterprise-help-desk",
    esTitle: es.Cases["enterprise-help-desk"].title,
    enTitle: en.Cases["enterprise-help-desk"].title,
    organization: "Grupo Kong",
  },
  {
    slug: "pos-billing",
    esTitle: es.Cases["pos-billing"].title,
    enTitle: en.Cases["pos-billing"].title,
    organization: "Castillo de Chancay",
  },
  {
    slug: "ecommerce-platforms",
    esTitle: es.Cases["ecommerce-platforms"].title,
    enTitle: en.Cases["ecommerce-platforms"].title,
    organization: "Grupo Kong",
    metric: "50K+",
  },
] as const;

test("projects index lists professional cases and personal projects", async ({
  page,
}) => {
  await page.goto("/es/projects");
  await expect(
    page.getByRole("heading", { level: 1, name: es.Projects.title }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: new RegExp(es.Cases["enterprise-erp"].title),
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /ZEPHYRA/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /ARM/ })).toBeVisible();

  await page.getByRole("button", { name: es.Projects.filterPersonal }).click();
  await expect(page.getByRole("link", { name: /ZEPHYRA/ })).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: new RegExp(es.Cases["enterprise-erp"].title),
    }),
  ).toBeHidden();
});

test("featured work links open case studies", async ({ page }) => {
  await page.goto("/es");
  await page
    .locator("#work")
    .getByRole("link", { name: new RegExp(es.Cases["enterprise-erp"].title) })
    .click();
  await expect(page).toHaveURL(/\/es\/projects\/enterprise-erp\/?$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: es.Cases["enterprise-erp"].title,
    }),
  ).toBeVisible();
});

test("professional case studies render verified facts and navigation", async ({
  page,
}) => {
  for (const study of caseStudies) {
    await page.goto(`/es/projects/${study.slug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: study.esTitle }),
    ).toBeVisible();
    await expect(page.getByText(study.organization).first()).toBeVisible();
    await expect(page.getByText(es.Cases.conceptual)).toBeVisible();
    await expect(
      page.getByRole("link", { name: es.Projects.back }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: new RegExp(es.Cases.next) }),
    ).toBeVisible();
    if ("metric" in study && study.metric) {
      await expect(page.getByText(study.metric, { exact: true })).toBeVisible();
    }
    await expect(page.locator("a[href^='http']")).toHaveCount(0);
    await expect(page.locator("img")).toHaveCount(0);
  }
});

test("legacy case keeps Node.js and Java results apart", async ({ page }) => {
  await page.goto("/es/projects/legacy-modernization");
  await expect(
    page.getByRole("heading", { name: es.Cases.nodeGroup }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: es.Cases.javaGroup }),
  ).toBeVisible();
  await expect(page.getByText("40%", { exact: true })).toBeVisible();
  await expect(page.getByText("10K+", { exact: true })).toBeVisible();
});

test("personal project routes stay minimal", async ({ page }) => {
  await page.goto("/en/projects/arm");
  await expect(
    page.getByRole("heading", { level: 1, name: "ARM" }),
  ).toBeVisible();
  await expect(page.getByText(en.Projects.summary)).toBeVisible();
  await expect(page.locator("a[href^='http']")).toHaveCount(0);
});

test("language switch preserves the case study", async ({ page }) => {
  await page.goto("/es/projects/document-management");
  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: "English" })
    .click();
  await expect(page).toHaveURL(/\/en\/projects\/document-management\/?$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: en.Cases["document-management"].title,
    }),
  ).toBeVisible();
});

test("theme preference persists on a case study", async ({ page }) => {
  await page.goto("/en/projects/pos-billing");
  await page.getByRole("button", { name: en.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("experience links open the related case study", async ({ page }) => {
  await page.goto("/es");
  await page
    .locator("#experience")
    .getByRole("link", { name: es.Cases["ecommerce-platforms"].title })
    .click();
  await expect(page).toHaveURL(/\/es\/projects\/ecommerce-platforms\/?$/);
});

test("case study stays inside a narrow viewport and accepts keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/es/projects/enterprise-erp");
  const overflows = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  );
  expect(overflows).toBe(false);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
});

test("case studies do not emit application errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  await page.goto("/es/projects/document-management");
  await page.goto("/en/projects/legacy-modernization");

  const relevant = errors.filter(
    (entry) => !entry.includes("favicon") && !entry.includes("data-cursor-ref"),
  );
  expect(relevant).toEqual([]);
});
