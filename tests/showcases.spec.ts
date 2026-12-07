import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { estimateCharge } from "../src/showcases/voltage/voltage-content";

const locales = [
  ["es", es],
  ["en", en],
] as const;

const brands = [
  {
    slug: "nora",
    brand: "NŌRA",
    font: /Jost/,
    background: "rgb(247, 243, 238)",
    menu: { open: es.Nora.nav.open, close: es.Nora.nav.close },
    link: { name: es.Nora.nav.shelf, hash: /#shelf$/ },
    nav: es.Nora.nav.label,
    language: es.Nora.nav.language,
    demo: es.Nora.demo.label,
  },
  {
    slug: "voltage",
    brand: "VOLTAGE",
    font: /Oxanium/,
    background: "rgb(8, 9, 12)",
    menu: { open: es.Voltage.nav.open, close: es.Voltage.nav.close },
    link: { name: es.Voltage.nav.configure, hash: /#configure$/ },
    nav: es.Voltage.nav.label,
    language: es.Voltage.nav.language,
    demo: es.Voltage.demo.label,
  },
  {
    slug: "orbit",
    brand: "ORBIT",
    font: /Bricolage/,
    background: "rgb(244, 245, 250)",
    menu: { open: es.Orbit.nav.open, close: es.Orbit.nav.close },
    link: { name: es.Orbit.nav.pricing, hash: /#pricing$/ },
    nav: es.Orbit.nav.label,
    language: es.Orbit.nav.language,
    demo: es.Orbit.demo.label,
  },
] as const;

/** Matches a label whose text starts with `name`, not one that merely mentions it. */
function startsWith(name: string) {
  return new RegExp(`^${name}`);
}

function trackWrites(page: Page) {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") {
      writes.push(`${request.method()} ${request.url()}`);
    }
  });
  return writes;
}

for (const brand of brands) {
  test.describe(`${brand.brand} showcase`, () => {
    test("renders in both languages with its own metadata", async ({
      page,
    }) => {
      for (const [locale, messages] of locales) {
        await page.goto(`/${locale}/showcase/${brand.slug}`);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page).toHaveTitle(
          `${brand.brand} · ${messages.Experiences.items[brand.slug].tagline}`,
        );
        await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
          "href",
          new RegExp(`/${locale}/showcase/${brand.slug}$`),
        );
        for (const alternate of ["es", "en"]) {
          await expect(
            page.locator(`link[rel='alternate'][hreflang='${alternate}']`),
          ).toHaveAttribute(
            "href",
            new RegExp(`/${alternate}/showcase/${brand.slug}$`),
          );
        }
        await expect(
          page.getByText(messages[brandKey(brand.slug)].demo.label),
        ).toBeVisible();
        await expect(
          page.getByRole("link", {
            name: messages[brandKey(brand.slug)].demo.back,
          }),
        ).toHaveAttribute("href", `/${locale}/experiences/${brand.slug}`);
      }
    });

    test("is isolated from the portfolio shell, theme and fonts", async ({
      page,
    }) => {
      await page.goto(`/es/showcase/${brand.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("html")).not.toHaveClass(/dark|light/);
      await expect(
        page.getByRole("button", { name: es.Theme.switchToLight }),
      ).toHaveCount(0);
      await expect(page.getByText(es.Footer.title)).toHaveCount(0);
      await expect(page.getByText(es.Nav.contact, { exact: true })).toHaveCount(
        0,
      );
      await expect(page.locator("[data-chapter-heading]")).toHaveCount(0);

      const styles = await page.evaluate((slug) => {
        const heading = document.querySelector("h1");
        const root = document.querySelector(`[data-brand='${slug}']`);
        return {
          headingFont: heading ? getComputedStyle(heading).fontFamily : "",
          background: root ? getComputedStyle(root).backgroundColor : "",
          bodyMargin: getComputedStyle(document.body).margin,
        };
      }, brand.slug);
      expect(styles.headingFont).toMatch(brand.font);
      expect(styles.background).toBe(brand.background);
      expect(styles.bodyMargin).toBe("0px");
    });

    test("portfolio pages do not load this brand's fonts or styles", async ({
      page,
    }) => {
      await page.goto("/es/experiences");
      await page.goto(`/es/experiences/${brand.slug}`);
      const html = await page.content();
      expect(html).not.toContain(`font-${brand.slug}`);
      await expect(page.locator(`[data-brand='${brand.slug}']`)).toHaveCount(0);
    });

    test("mobile menu collapses, closes with Escape and nothing overflows", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/es/showcase/${brand.slug}`);

      const toggle = page.getByRole("button", { name: brand.menu.open });
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      const link = page
        .getByRole("navigation", { name: brand.nav })
        .getByRole("link", { name: brand.link.name });
      await expect(link).toBeHidden();

      await toggle.click();
      await expect(
        page.getByRole("button", { name: brand.menu.close }),
      ).toHaveAttribute("aria-expanded", "true");
      await expect(link).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(toggle).toBeFocused();

      await toggle.click();
      await link.click();
      await expect(page).toHaveURL(brand.link.hash);
      await expect(toggle).toHaveAttribute("aria-expanded", "false");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("stays complete without JavaScript", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`http://127.0.0.1:3000/es/showcase/${brand.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page
          .getByRole("navigation", { name: brand.nav })
          .getByRole("link", { name: brand.link.name }),
      ).toBeVisible();
      await expect(page.locator("[data-hidden]")).toHaveCount(0);
      await context.close();
    });

    test("reduced motion shows everything and stops animation", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/es/showcase/${brand.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("[data-hidden]")).toHaveCount(0);
      const animated = await page.evaluate(
        () =>
          Array.from(document.querySelectorAll("*")).filter(
            (node) => getComputedStyle(node).animationName !== "none",
          ).length,
      );
      expect(animated).toBe(0);
    });

    test("language switch keeps the same showcase", async ({ page }) => {
      await page.goto(`/es/showcase/${brand.slug}`);
      const language = page.getByRole("navigation", { name: brand.language });
      await expect(language.getByRole("link", { name: "ES" })).toHaveAttribute(
        "aria-current",
        "true",
      );
      await language.getByRole("link", { name: "EN" }).click();
      await expect(page).toHaveURL(new RegExp(`/en/showcase/${brand.slug}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    });

    test("creative case documents the brand and says it is fictional", async ({
      page,
    }) => {
      for (const [locale, messages] of locales) {
        await page.goto(`/${locale}/experiences/${brand.slug}`);
        await expect(
          page.getByRole("heading", { level: 1, name: brand.brand }),
        ).toBeVisible();
        await expect(
          page.getByText(messages.Experiences.items[brand.slug].brief),
        ).toBeVisible();
        await expect(
          page.getByText(messages.Experiences.case.natureBody),
        ).toBeVisible();
        await expect(
          page
            .getByRole("main")
            .getByRole("link", { name: messages.Experiences.case.openSite }),
        ).toHaveAttribute("href", `/${locale}/showcase/${brand.slug}`);
      }
    });
  });
}

function brandKey(slug: (typeof brands)[number]["slug"]) {
  switch (slug) {
    case "nora":
      return "Nora";
    case "voltage":
      return "Voltage";
    case "orbit":
      return "Orbit";
  }
}

/* NŌRA */

test.describe("NŌRA interactions", () => {
  test("ritual finder builds a routine and sends it to the tray", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/nora");
    const quiz = page.locator("[data-quiz]");
    await quiz.scrollIntoViewIfNeeded();

    const next = quiz.getByRole("button", { name: es.Nora.ritual.next });
    await expect(next).toBeDisabled();

    await quiz
      .locator("label", {
        hasText: startsWith(es.Nora.ritual.options.oily.name),
      })
      .click();
    await expect(next).toBeEnabled();
    await next.click();
    await expect(quiz.locator("[data-question='focus']")).toBeFocused();

    await quiz
      .locator("label", {
        hasText: startsWith(es.Nora.ritual.options.hydration.name),
      })
      .click();
    await next.click();
    await quiz
      .locator("label", {
        hasText: startsWith(es.Nora.ritual.options.night.name),
      })
      .click();
    await quiz.getByRole("button", { name: es.Nora.ritual.seeRoutine }).click();

    const steps = quiz.locator("[data-routine-step]");
    await expect(steps).toHaveCount(4);
    await expect(
      quiz.getByRole("heading", { name: es.Nora.ritual.result.title.night }),
    ).toBeVisible();
    expect(
      await steps.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("data-routine-step")),
      ),
    ).toEqual(["cleanse", "prep", "treat", "seal"]);

    await quiz
      .getByRole("button", { name: es.Nora.ritual.result.addAll })
      .click();
    const tray = page.locator("[data-tray]");
    await expect(tray.locator("[data-tray-item]")).toHaveCount(4);
    await expect(page.locator("[data-tray-pill]")).toContainText("4");
    await expect(tray).toContainText(es.Nora.tray.note);

    await tray
      .locator("[data-tray-item='brote']")
      .getByRole("button", { name: new RegExp(es.Nora.tray.remove) })
      .click();
    await expect(tray.locator("[data-tray-item]")).toHaveCount(3);
    await tray.getByRole("button", { name: es.Nora.tray.clear }).click();
    await expect(tray.locator("[data-tray-empty]")).toBeVisible();
    await expect(page.locator("[data-tray-pill]")).toHaveCount(0);
    expect(writes).toEqual([]);
  });

  test("shelf filters by step, shows detail and carries the size to the tray", async ({
    page,
  }) => {
    await page.goto("/es/showcase/nora");
    const shelf = page.locator("#shelf");
    await shelf.scrollIntoViewIfNeeded();
    await expect(shelf.locator("[data-product]")).toHaveCount(7);

    await shelf
      .getByRole("button", { name: es.Nora.steps.treat, exact: true })
      .click();
    await expect(shelf.locator("[data-product]")).toHaveCount(2);

    await shelf.locator("[data-product='luna']").click();
    const detail = shelf.locator("[data-detail]");
    await expect(detail).toHaveAttribute("data-detail", "luna");

    await detail.locator("label", { hasText: "50 ml" }).click();
    await detail.getByRole("button", { name: es.Nora.shelf.add }).click();
    await expect(page.locator("[data-tray-item='luna']")).toContainText(
      "50 ml",
    );

    await detail.locator("label", { hasText: "30 ml" }).click();
    await expect(page.locator("[data-tray-item='luna']")).toContainText(
      "30 ml",
    );
  });

  test("ingredient tabs work with the keyboard", async ({ page }) => {
    await page.goto("/en/showcase/nora");
    const list = page.getByRole("tablist", {
      name: en.Nora.ingredients.tablist,
    });
    await list.scrollIntoViewIfNeeded();
    const first = list.getByRole("tab").first();
    await first.focus();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    const second = list.getByRole("tab").nth(1);
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(second).toBeFocused();
    await expect(page.locator("[data-ingredient='rice-water']")).toBeVisible();
    await expect(page.locator("[data-ingredient='white-tea']")).toBeHidden();
    await page.keyboard.press("End");
    await expect(page.locator("[data-ingredient='kaolin']")).toBeVisible();
    await page.keyboard.press("Home");
    await expect(page.locator("[data-ingredient='white-tea']")).toBeVisible();
  });
});

/* VOLTAGE */

test.describe("VOLTAGE interactions", () => {
  test("charge estimate is a pure, deterministic calculation", () => {
    expect(estimateCharge({ from: 10, to: 80, kw: 350 })).toEqual({
      minutes: 13,
      kwh: 70,
      km: 504,
    });
    expect(estimateCharge({ from: 10, to: 80, kw: 150 }).minutes).toBe(31);
    expect(estimateCharge({ from: 10, to: 80, kw: 11 }).minutes).toBe(424);
    expect(estimateCharge({ from: 50, to: 50, kw: 150 }).minutes).toBe(0);
  });

  test("hero streamlines are a canvas and the car is described as illustrative", async ({
    page,
  }) => {
    await page.goto("/es/showcase/voltage");
    await expect(page.locator("canvas")).toHaveCount(1);
    await expect(page.locator("canvas")).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByText(es.Voltage.hero.note)).toBeVisible();
    const size = await page
      .locator("canvas")
      .evaluate((node) => (node as HTMLCanvasElement).width);
    expect(size).toBeGreaterThan(0);
  });

  test("chapters scroll region is focusable and the arrows move it", async ({
    page,
  }) => {
    await page.goto("/es/showcase/voltage");
    const track = page.getByRole("region", {
      name: es.Voltage.chapters.label,
    });
    await track.scrollIntoViewIfNeeded();
    await expect(track).toHaveAttribute("tabindex", "0");
    await expect(track.locator("[data-chapter]")).toHaveCount(4);
    const before = await track.evaluate((node) => node.scrollLeft);
    await page.getByRole("button", { name: es.Voltage.chapters.next }).click();
    await expect
      .poll(() => track.evaluate((node) => node.scrollLeft))
      .toBeGreaterThan(before);
  });

  test("configurator changes finish, wheels, range and lights", async ({
    page,
  }) => {
    await page.goto("/es/showcase/voltage");
    const root = page.locator("[data-configurator]");
    await root.scrollIntoViewIfNeeded();
    const stage = root.locator("[data-finish]");
    await expect(stage).toHaveAttribute("data-finish", "ember");

    await root
      .locator("label", { hasText: es.Voltage.configure.finishes.cobalt })
      .click();
    await expect(stage).toHaveAttribute("data-finish", "cobalt");
    await expect(root.locator("[data-summary-finish]")).toHaveText(
      es.Voltage.configure.finishes.cobalt,
    );

    await expect(root.locator("[data-summary-range]")).toContainText("700 km");
    await root
      .locator("label", { hasText: es.Voltage.configure.wheels.aero.name })
      .click();
    await expect(stage).toHaveAttribute("data-wheel", "aero");
    await expect(root.locator("[data-summary-range]")).toContainText("720 km");
    await expect(root.locator("[data-summary-range]")).toContainText(
      es.Voltage.configure.summary.illustrative,
    );

    const lights = root.getByRole("button", {
      name: es.Voltage.configure.lightsOn,
    });
    await lights.click();
    await expect(stage).toHaveAttribute("data-lights", "on");
    await expect(
      root.getByRole("button", { name: es.Voltage.configure.lightsOff }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("charge simulator reacts to sliders and charger type", async ({
    page,
  }) => {
    await page.goto("/es/showcase/voltage");
    const charge = page.locator("[data-charge]");
    await charge.scrollIntoViewIfNeeded();
    await expect(charge.locator("[data-charge-time]")).toHaveText("31 min");

    await charge
      .locator("label", { hasText: es.Voltage.charge.chargers.ultra })
      .click();
    await expect(charge.locator("[data-charge-time]")).toHaveText("13 min");
    await charge
      .locator("label", { hasText: es.Voltage.charge.chargers.home })
      .click();
    await expect(charge.locator("[data-charge-time]")).toHaveText("7 h 4 min");
    await expect(charge.locator("[data-charge-energy]")).toHaveText("70 kWh");

    await page.getByLabel(es.Voltage.charge.from).fill("90");
    await expect(page.getByLabel(es.Voltage.charge.to)).toHaveValue("95");
    await expect(charge.locator("[data-charge-range]")).toHaveText("36 km");
    await expect(page.getByText(es.Voltage.charge.assumptions)).toBeVisible();
  });

  test("interest form states that nothing is sent or reserved", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/voltage");
    await expect(page.getByText(es.Voltage.interest.demoNotice)).toBeVisible();
    await page
      .getByLabel(es.Voltage.interest.name, { exact: true })
      .fill("Ada Prueba");
    await page
      .getByLabel(es.Voltage.interest.email, { exact: true })
      .fill("ada@example.com");
    await page
      .getByRole("button", { name: es.Voltage.interest.submit })
      .click();
    const summary = page.locator("[data-interest-summary]");
    await expect(summary).toContainText(es.Voltage.interest.summaryNotice);
    await expect(summary).toContainText("Ada Prueba");
    expect(writes).toEqual([]);
  });
});

/* ORBIT */

test.describe("ORBIT interactions", () => {
  test("workspace tasks, activity range and team filter respond", async ({
    page,
  }) => {
    await page.goto("/es/showcase/orbit");
    const workspace = page.locator("[data-workspace]");
    await expect(workspace.locator("[data-progress]")).toHaveText("50%");

    await workspace
      .getByRole("checkbox", { name: es.Orbit.workspace.tasks.items.launch })
      .check();
    await expect(workspace.locator("[data-progress]")).toHaveText("75%");
    await workspace
      .getByRole("checkbox", { name: es.Orbit.workspace.tasks.items.brief })
      .uncheck();
    await expect(workspace.locator("[data-progress]")).toHaveText("50%");

    await expect(workspace.locator("[data-bars]")).toHaveAttribute(
      "data-bars",
      "week",
    );
    await workspace
      .getByRole("button", { name: es.Orbit.workspace.activity.ranges.month })
      .click();
    await expect(workspace.locator("[data-bars]")).toHaveAttribute(
      "data-bars",
      "month",
    );
    await expect(workspace).toContainText("77");

    await expect(workspace.locator("[data-person]")).toHaveCount(5);
    await workspace
      .getByRole("button", { name: es.Orbit.workspace.team.filters.away })
      .click();
    await expect(workspace.locator("[data-person]")).toHaveCount(2);
  });

  test("command palette opens with the keyboard, filters and runs commands", async ({
    page,
  }) => {
    await page.goto("/es/showcase/orbit");
    const palette = page.locator("[data-palette]");
    await expect(palette).toBeHidden();
    // The shortcut listener attaches after hydration and the trigger button
    // only renders once hydrated, so wait for it before pressing the keys.
    await expect(page.locator("[data-palette-open]")).toBeAttached();

    await page.keyboard.press("Control+k");
    await expect(palette).toBeVisible();
    const input = palette.getByRole("combobox");
    await expect(input).toBeFocused();

    await input.fill("preci");
    await expect(palette.getByRole("option")).toHaveCount(3);
    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await expect(
      palette.getByRole("option", {
        name: new RegExp(es.Orbit.palette.commands.annual),
      }),
    ).toHaveAttribute("aria-selected", "true");
    await input.press("Enter");

    await expect(palette).toBeHidden();
    const pricing = page.locator("[data-pricing]");
    await expect(pricing).toHaveAttribute("data-cycle", "annual");
    await expect(page).toHaveURL(/#pricing$/);

    await page
      .getByRole("button", { name: new RegExp(es.Orbit.palette.open) })
      .click();
    await expect(palette).toBeVisible();
    // The native `close` event is queued after the dialog hides and resets the
    // query, so let it run before typing again.
    await palette.evaluate((element) => {
      (window as unknown as { paletteClosed: Promise<void> }).paletteClosed =
        new Promise<void>((resolve) => {
          element.addEventListener("close", () => setTimeout(resolve, 0), {
            once: true,
          });
        });
    });
    await page.keyboard.press("Escape");
    await expect(palette).toBeHidden();
    await page.evaluate(
      () =>
        (window as unknown as { paletteClosed: Promise<void> }).paletteClosed,
    );

    await page.keyboard.press("Control+k");
    await expect(palette).toBeVisible();
    await palette.getByRole("combobox").fill("zzzz");
    await expect(palette.getByText(es.Orbit.palette.empty)).toBeVisible();
  });

  test("pricing switches billing and marks a plan without creating anything", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/en/showcase/orbit");
    const pricing = page.locator("[data-pricing]");
    await pricing.scrollIntoViewIfNeeded();
    await expect(pricing.locator("[data-plan='team'] [data-price]")).toHaveText(
      "$12",
    );

    const billing = pricing.getByRole("switch", {
      name: en.Orbit.pricing.switchLabel,
    });
    await expect(billing).toHaveAttribute("aria-checked", "false");
    await billing.click();
    await expect(billing).toHaveAttribute("aria-checked", "true");
    await expect(pricing.locator("[data-plan='team'] [data-price]")).toHaveText(
      "$10",
    );
    await expect(
      pricing.locator("[data-plan='business'] [data-price]"),
    ).toHaveText("$25");

    await expect(pricing.locator("[data-pricing-note]")).toHaveText(
      en.Orbit.pricing.note,
    );
    await pricing
      .locator("[data-plan='team']")
      .getByRole("button", { name: new RegExp(en.Orbit.pricing.choose) })
      .click();
    await expect(pricing.locator("[data-pricing-note]")).toContainText("Team");
    await expect(pricing.locator("[data-pricing-note]")).toContainText(
      "nothing was charged",
    );
    expect(writes).toEqual([]);
  });

  test("FAQ opens one answer at a time without JavaScript", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/es/showcase/orbit");
    const first = page.locator("[data-faq='what']");
    const second = page.locator("[data-faq='data']");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
    await second.locator("summary").click();
    await expect(second).toHaveAttribute("open", "");
    await expect(first).not.toHaveAttribute("open", "");
    await context.close();
  });

  test("contact form states that nothing is sent", async ({ page }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/orbit");
    await expect(page.getByText(es.Orbit.contact.demoNotice)).toBeVisible();
    await page
      .getByLabel(es.Orbit.contact.name, { exact: true })
      .fill("Ada Prueba");
    await page
      .getByLabel(es.Orbit.contact.email, { exact: true })
      .fill("ada@example.com");
    await page.getByRole("button", { name: es.Orbit.contact.submit }).click();
    const summary = page.locator("[data-contact-summary]");
    await expect(summary).toContainText(es.Orbit.contact.summaryNotice);
    await expect(summary).toContainText("Ada Prueba");
    expect(writes).toEqual([]);
  });
});
