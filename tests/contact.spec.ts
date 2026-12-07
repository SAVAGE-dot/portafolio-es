import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { buildContactMail } from "../src/lib/contact/send";
import { RateLimiter } from "../src/lib/contact/rate-limit";
import { validateContact } from "../src/lib/contact/schema";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  topic: "project",
  message: "Necesito apoyo para modernizar una plataforma interna de gestión.",
};

test.describe("contact: server rules", () => {
  test("accepts a complete message and trims it", () => {
    const result = validateContact({ ...valid, name: "  Ada Lovelace  " });
    expect(result.errors).toBeNull();
    expect(result.data?.name).toBe("Ada Lovelace");
  });

  test("returns one translatable code per failing field", () => {
    const result = validateContact({
      name: "",
      email: "no-es-un-correo",
      topic: "spam",
      message: "corto",
    });
    expect(result.errors).toEqual({
      name: "required",
      email: "invalid",
      topic: "invalid",
      message: "tooShort",
    });
  });

  test("enforces length and link limits", () => {
    expect(
      validateContact({ ...valid, message: "x".repeat(2001) }).errors,
    ).toEqual({ message: "tooLong" });
    expect(
      validateContact({
        ...valid,
        message: `${valid.message} http://a.test http://b.test www.c.test`,
      }).errors,
    ).toEqual({ message: "tooManyLinks" });
    expect(
      validateContact({ ...valid, name: "Ada\r\nBcc: x@y.test" }).errors,
    ).toEqual({ name: "invalid" });
  });

  test("every error code and field label exists in both languages", () => {
    for (const messages of [es, en]) {
      const form = messages.Contact.form;
      for (const code of [
        "required",
        "tooShort",
        "tooLong",
        "invalid",
        "tooManyLinks",
      ]) {
        expect(form.errors).toHaveProperty(code);
      }
      for (const status of [
        "success",
        "unavailable",
        "rateLimited",
        "tooFast",
        "failed",
      ]) {
        expect(form.status).toHaveProperty(status);
      }
      expect(Object.keys(form.topics)).toEqual([
        "opportunity",
        "project",
        "collaboration",
        "other",
      ]);
    }
  });

  test("the mail is plain text, one-line subject, replies to the sender", () => {
    const mail = buildContactMail(
      { ...valid, name: "Ada\u2028Bcc: x", topic: "project" } as never,
      "en",
      { apiKey: "k", to: ["to@example.test"], from: "from@example.test" },
    );
    expect(mail.subject).not.toMatch(/[\r\n\u2028]/);
    expect(mail.replyTo).toBe("ada@example.com");
    expect(mail.to).toEqual(["to@example.test"]);
    expect(mail).not.toHaveProperty("html");
    expect(mail.text).toContain(valid.message);
  });

  test("the limiter never keeps more than its hard cap of keys", () => {
    const limiter = new RateLimiter(() => 0);
    for (let i = 0; i < 6000; i++) limiter.take(`k${i}`, 1, 1000);
    const size = (limiter as unknown as { hits: Map<string, number[]> }).hits
      .size;
    expect(size).toBeLessThanOrEqual(5000);
  });

  test("the limiter blocks the excess and recovers after the window", () => {
    let clock = 0;
    const limiter = new RateLimiter(() => clock);
    expect(limiter.take("a", 2, 1000)).toBe(true);
    expect(limiter.take("a", 2, 1000)).toBe(true);
    expect(limiter.take("a", 2, 1000)).toBe(false);
    expect(limiter.take("b", 2, 1000)).toBe(true);
    expect(limiter.peek("a", 2, 1000)).toBe(false);
    clock = 1001;
    expect(limiter.peek("a", 2, 1000)).toBe(true);
    expect(limiter.take("a", 2, 1000)).toBe(true);
  });
});

/** Each test is a different visitor, so the shared attempt limit never mixes. */
async function visitor(page: Page, id: string) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `203.0.113.${id}` });
}

async function fill(page: Page, copy: typeof es, values = valid) {
  const form = copy.Contact.form;
  await page.getByLabel(form.name).fill(values.name);
  await page.getByLabel(form.email).fill(values.email);
  await page.getByLabel(form.message).fill(values.message);
}

test.describe("contact: form", () => {
  test("invalid input shows linked errors and keeps what was typed", async ({
    page,
  }) => {
    await visitor(page, "11");
    await page.goto("/es/contact");
    await page.waitForLoadState("networkidle");
    const form = es.Contact.form;
    await page.getByLabel(form.name).fill("A");
    await page.getByLabel(form.email).fill("mal");
    await page.getByRole("button", { name: form.submit }).click();

    const alert = page.locator("main [role=alert]");
    await expect(alert).toBeFocused();
    await expect(alert).toContainText(form.errorsTitle);
    await expect(page.getByLabel(form.email)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByLabel(form.email)).toHaveAccessibleDescription(
      form.errors.invalid,
    );
    await expect(page.getByLabel(form.name)).toHaveValue("A");
    await expect(page.getByLabel(form.email)).toHaveValue("mal");
  });

  test("without mail settings it says so instead of pretending to send", async ({
    page,
  }) => {
    await visitor(page, "12");
    await page.goto("/en/contact");
    await page.waitForLoadState("networkidle");
    await fill(page, en);
    await page.waitForTimeout(1700); // past the minimum fill time
    await page.getByRole("button", { name: en.Contact.form.submit }).click();
    await expect(page.getByRole("status")).toHaveText(
      en.Contact.form.status.unavailable,
    );
    await expect(page.getByLabel(en.Contact.form.name)).toHaveValue(valid.name);
  });

  test("a filled honeypot gets a quiet success and nothing else", async ({
    page,
  }) => {
    await visitor(page, "13");
    await page.goto("/es/contact");
    await page.waitForLoadState("networkidle");
    await page.locator("input[name='website']").evaluate((input) => {
      (input as HTMLInputElement).value = "https://spam.test";
    });
    await page.getByRole("button", { name: es.Contact.form.submit }).click();
    await expect(page.getByRole("status")).toHaveText(
      es.Contact.form.status.success,
    );
  });

  test("a form submitted instantly is asked to wait", async ({ page }) => {
    await visitor(page, "14");
    await page.goto("/es/contact");
    await page.waitForLoadState("networkidle");
    await fill(page, es);
    await page.locator("input[name='startedAt']").evaluate((input) => {
      (input as HTMLInputElement).value = String(Date.now());
    });
    await page.getByRole("button", { name: es.Contact.form.submit }).click();
    await expect(page.getByRole("status")).toHaveText(
      es.Contact.form.status.tooFast,
    );
  });

  test("the honeypot is out of reach and the form is labelled", async ({
    page,
  }) => {
    await page.goto("/es/contact");
    const trap = page.locator("input[name='website']");
    await expect(trap).toHaveAttribute("tabindex", "-1");
    await expect(
      page.locator("[aria-hidden='true'] input[name='website']"),
    ).toHaveCount(1);
    await expect(
      page.getByRole("form", { name: es.Contact.form.title }),
    ).toBeVisible();
    await expect(page.locator("main")).not.toContainText("@");
    const html = await page.content();
    expect(html).not.toContain("RESEND_API_KEY");
  });

  test("works without JavaScript through the server action", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      extraHTTPHeaders: { "x-forwarded-for": "203.0.113.15" },
    });
    const page = await context.newPage();
    await page.goto("/es/contact");
    await page.getByLabel(es.Contact.form.name).fill("A");
    await page.getByRole("button", { name: es.Contact.form.submit }).click();
    await expect(page.locator("main [role=alert]")).toContainText(
      es.Contact.form.errorsTitle,
    );
    await context.close();
  });

  test("the form fits a phone without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/en/contact");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
