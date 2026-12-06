import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";

const locales = [
  ["es", es],
  ["en", en],
] as const;

function sequence(length: number) {
  return Array.from({ length }, (_, index) =>
    String(index + 1).padStart(2, "0"),
  );
}

async function domainNumbers(page: Page) {
  const numbers = await page
    .locator("[data-capability] > span:first-child")
    .allTextContents();
  return numbers.sort();
}

function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null
      ? keys(child as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

test("KipuKitchen renders its stack and every grouped domain in both languages", async ({
  page,
}) => {
  for (const [locale, messages] of locales) {
    const copy = messages.Products.kipukitchen;
    await page.goto(`/${locale}/projects/kipukitchen`);
    await expect(
      page.getByRole("heading", { level: 1, name: "KipuKitchen" }),
    ).toBeVisible();
    await expect(
      page.getByText(copy.type, { exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator("[data-product-stack] dd")).toHaveText([
      "React",
      "PHP · Laravel",
      "MySQL",
      "Flutter",
      ".NET",
      "SUNAT",
      "Niubiz · sandbox",
    ]);
    await expect(page.locator("[data-platform]")).toHaveCount(3);
    await expect(page.locator("[data-capability-group]")).toHaveCount(5);
    await expect(page.locator("[data-capability]")).toHaveCount(53);
    for (const group of Object.values(copy.groups)) {
      await expect(
        page.getByRole("heading", { name: group, exact: true }),
      ).toBeVisible();
    }
    await expect(page.locator("[data-payments-status]")).toHaveAttribute(
      "data-payments-status",
      "sandbox",
    );
    await expect(page.getByText(copy.paymentsBody)).toBeVisible();
    await expect(page.getByText(copy.invoicingBody)).toBeVisible();
    await expect(page.getByText(messages.Products.conceptual)).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: messages.Products.contactTitle })
        .getByRole("link", { name: messages.Products.contactAction }),
    ).toHaveAttribute("href", `/${locale}/contact`);
    const related = page.getByRole("region", {
      name: messages.Products.relatedTitle,
    });
    await expect(related.getByRole("link")).toHaveCount(2);
    await expect(
      related.getByRole("link", { name: /KhipuTicket/ }),
    ).toHaveAttribute("href", `/${locale}/projects/khiputicket`);
  }
});

test("KhipuTicket keeps all 27 numbered domains inside six areas", async ({
  page,
}) => {
  for (const [locale, messages] of locales) {
    const copy = messages.Products.khiputicket;
    await page.goto(`/${locale}/projects/khiputicket`);
    await expect(
      page.getByRole("heading", { level: 1, name: "KhipuTicket" }),
    ).toBeVisible();
    await expect(
      page.getByText(copy.type, { exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator("[data-product-stack] dd")).toHaveText([
      "React",
      "Python · FastAPI",
      "MySQL",
    ]);
    await expect(page.locator("[data-capability-group]")).toHaveCount(6);
    await expect(page.locator("[data-capability]")).toHaveCount(27);
    expect(await domainNumbers(page)).toEqual(sequence(27));
    for (const domain of Object.values(copy.domains)) {
      await expect(page.getByText(domain, { exact: true })).toBeVisible();
    }
    for (const area of Object.values(copy.areas)) {
      await expect(
        page.getByRole("heading", { level: 3, name: area, exact: true }),
      ).toBeVisible();
    }
    await expect(page.getByText(copy.frameworkNote)).toBeVisible();
  }
});

test("Grupo Kong case studies keep their domains and employment context", async ({
  page,
}) => {
  const studies = [
    { slug: "corporate-intranet", count: 17, groups: 5 },
    { slug: "enterprise-help-desk", count: 15, groups: 5 },
  ] as const;

  for (const [locale, messages] of locales) {
    for (const study of studies) {
      const copy = messages.Cases[study.slug];
      await page.goto(`/${locale}/projects/${study.slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: copy.title }),
      ).toBeVisible();
      await expect(page.getByText(copy.category).first()).toBeVisible();
      await expect(page.getByText("Grupo Kong").first()).toBeVisible();
      await expect(
        page.getByText(messages.Roles.fullStack, { exact: true }),
      ).toBeVisible();
      await expect(page.getByText(messages.Cases.employmentNote)).toBeVisible();
      await expect(page.locator("[data-capability-group]")).toHaveCount(
        study.groups,
      );
      await expect(page.locator("[data-capability]")).toHaveCount(study.count);
      expect(await domainNumbers(page)).toEqual(sequence(study.count));
      for (const domain of Object.values(copy.domains)) {
        await expect(page.getByText(domain, { exact: true })).toBeVisible();
      }
      await expect(page.locator("main")).not.toContainText("KhipuTicket");
    }
  }
});

test("legacy product slugs redirect permanently per locale", async ({
  page,
  request,
}) => {
  const renamed = [
    ["independent-pos", "kipukitchen"],
    ["itsm", "khiputicket"],
  ] as const;

  for (const [from, to] of renamed) {
    for (const locale of ["es", "en"] as const) {
      const response = await request.get(`/${locale}/projects/${from}`, {
        maxRedirects: 0,
      });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(`/${locale}/projects/${to}`);
    }
  }

  await page.goto("/en/projects/itsm");
  await expect(page).toHaveURL(/\/en\/projects\/khiputicket\/?$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "KhipuTicket" }),
  ).toBeVisible();

  await page.goto("/projects/independent-pos");
  await expect(page).toHaveURL(/\/(es|en)\/projects\/kipukitchen\/?$/);
});

test("language and theme switches keep the product route", async ({ page }) => {
  await page.goto("/es/projects/kipukitchen");
  await page
    .getByRole("navigation", { name: es.Locale.label })
    .getByRole("link", { name: "English" })
    .click();
  await expect(page).toHaveURL(/\/en\/projects\/kipukitchen\/?$/);
  await expect(
    page.getByText(en.Products.kipukitchen.type, { exact: true }).first(),
  ).toBeVisible();

  await page.getByRole("button", { name: en.Theme.switchToLight }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.goto("/en/projects/khiputicket");
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("AI-assisted engineering reads as a methodology in About and Skills", async ({
  page,
}) => {
  for (const [locale, messages] of locales) {
    await page.goto(`/${locale}`);
    const about = page.locator("#about");
    await expect(
      about.getByRole("heading", { name: messages.About.aiTitle }),
    ).toBeVisible();
    await expect(about.getByText(messages.About.aiBody)).toBeVisible();
    await expect(about.locator("[data-practice-domains] li")).toHaveText(
      Object.values(messages.About.domains),
    );
    const steps = about.locator("[data-workflow-step]");
    await expect(steps).toHaveCount(5);
    for (const [index, step] of Object.values(
      messages.About.workflow,
    ).entries()) {
      await expect(steps.nth(index)).toContainText(step.title);
    }
    await expect(about.getByText(messages.About.workflowNote)).toBeVisible();
    await expect(about.locator("canvas")).toHaveCount(0);

    const ai = page.locator("[data-skill-group='ai']");
    await expect(
      ai.getByRole("heading", { name: messages.Skills.ai }),
    ).toBeVisible();
    for (const item of [
      "Cursor",
      "Claude",
      messages.Skills.agentsLabel,
      messages.Skills.contextLabel,
      messages.Skills.promptingLabel,
      messages.Skills.testingLabel,
      messages.Skills.reviewLabel,
      messages.Skills.documentationLabel,
    ]) {
      await expect(ai.getByText(item, { exact: true })).toBeVisible();
    }
    await expect(ai.getByText(messages.Skills.aiNote)).toBeVisible();
    await expect(page.locator("[data-skill-node]")).toHaveCount(7);

    await expect(page.locator("body")).not.toContainText(
      /\b(AI Engineer|Prompt Engineer|CTO|Software Architect)\b/,
    );
  }
});

test("message catalogs keep key parity", () => {
  const spanish = keys(es).sort();
  const english = keys(en).sort();
  expect(english).toEqual(spanish);
  for (const value of [...keys(es), ...keys(en)]) {
    expect(value).not.toMatch(/independent-pos|itsm/);
  }
});

test("product and Kong pages stay inside representative viewports", async ({
  page,
}) => {
  const paths = [
    "/es/projects/kipukitchen",
    "/en/projects/khiputicket",
    "/es/projects/corporate-intranet",
    "/en/projects/enterprise-help-desk",
  ];
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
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

test("product and Kong pages do not emit application errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  for (const locale of ["es", "en"]) {
    for (const slug of [
      "kipukitchen",
      "khiputicket",
      "corporate-intranet",
      "enterprise-help-desk",
    ]) {
      await page.goto(`/${locale}/projects/${slug}`);
    }
  }
  await page.goto("/es/projects/independent-pos");

  const relevant = errors.filter(
    (entry) => !entry.includes("favicon") && !entry.includes("data-cursor-ref"),
  );
  expect(relevant).toEqual([]);
});
