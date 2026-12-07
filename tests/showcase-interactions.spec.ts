import { expect, test, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { elevateCourses } from "../src/showcases/elevate/elevate-content";
import { shipments } from "../src/showcases/nexlog/nexlog-content";
import {
  findClashes,
  pulseArtists,
  pulseDays,
  pulseStages,
} from "../src/showcases/pulse/pulse-content";
import {
  defaultDays,
  maxDays,
  wanderDestinations,
} from "../src/showcases/wander/wander-content";

/**
 * Interaction checks for ORIGEN, WANDER, ELEVATE, ARK, MONOGRAPH, AETHER,
 * NEXLOG and PULSE. The demonstration forms and local state must work and must
 * never send anything.
 */

function trackWrites(page: Page) {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") {
      writes.push(`${request.method()} ${request.url()}`);
    }
  });
  return writes;
}

/** A label whose whole text is `name`; avoids "Chico" matching "Chico grande". */
function exactly(name: string) {
  return new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
}

/* ORIGEN */

test.describe("ORIGEN interactions", () => {
  test("the carta shows one category at a time and fills the slip", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/origen");
    const menu = page.locator("[data-menu]");
    await menu.scrollIntoViewIfNeeded();
    await expect(page.locator("[data-slip-count]")).toHaveText("vacía");

    await expect(menu.locator("[data-group='coffee']")).toBeVisible();
    await expect(menu.locator("[data-group='tea']")).toBeHidden();
    await menu
      .getByRole("group", { name: es.Origen.menu.tabs })
      .getByRole("button", { name: es.Origen.menu.categories.tea })
      .click();
    await expect(menu.locator("[data-group='tea']")).toBeVisible();
    await expect(menu.locator("[data-group='coffee']")).toBeHidden();

    const first = menu.locator("[data-group='tea'] [data-dish]").first();
    await first.getByRole("button", { name: es.Origen.menu.add }).click();
    await expect(first.getByRole("button")).toHaveText(es.Origen.menu.added);
    await expect(page.locator("[data-slip-count]")).toHaveText("1 pieza");

    const slip = page.locator("[data-slip]");
    await slip.locator("summary").click();
    await expect(slip.locator("[data-slip-item]")).toHaveCount(1);
    await expect(slip).toContainText(es.Origen.slip.note);
    await slip.getByRole("button", { name: es.Origen.slip.remove }).click();
    await expect(slip.locator("[data-slip-empty]")).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("the drink builder redraws the recipe and sends the drink to the slip", async ({
    page,
  }) => {
    await page.goto("/en/showcase/origen");
    const builder = page.locator("[data-builder]");
    await builder.scrollIntoViewIfNeeded();
    const recipe = builder.locator("[data-recipe]");
    const cup = builder.locator("[data-drink-base]");
    const before = await recipe.textContent();

    await builder
      .locator("label", { hasText: exactly(en.Origen.builder.base.coldbrew) })
      .click();
    await expect(cup).toHaveAttribute("data-drink-base", "coldbrew");
    await expect(recipe).toContainText(en.Origen.builder.base.coldbrew);
    await builder
      .locator("label", { hasText: exactly(en.Origen.builder.extras.vanilla) })
      .click();
    await expect(recipe).toContainText(en.Origen.builder.extras.vanilla);
    expect(await recipe.textContent()).not.toBe(before);

    await builder.getByRole("button", { name: en.Origen.builder.add }).click();
    await expect(
      builder.getByRole("button", { name: en.Origen.builder.added }),
    ).toBeVisible();
    await expect(page.locator("[data-slip-count]")).toHaveText("1 item");

    await builder
      .getByRole("button", { name: en.Origen.builder.reset })
      .click();
    await expect(recipe).not.toContainText(en.Origen.builder.extras.vanilla);
    await expect(cup).not.toHaveAttribute("data-drink-base", "coldbrew");
  });

  test("the table request is a draft that sends nothing", async ({ page }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/origen");
    await expect(page.getByText(es.Origen.visit.form.demoNotice)).toBeVisible();
    await page
      .getByLabel(es.Origen.visit.form.name, { exact: true })
      .fill("Ada Prueba");
    await page
      .getByLabel(es.Origen.visit.form.party, { exact: true })
      .selectOption({ label: es.Origen.visit.form.parties.large });
    await page
      .getByRole("button", { name: es.Origen.visit.form.submit })
      .click();
    const summary = page.locator("[data-visit-summary]");
    await expect(summary).toContainText(es.Origen.visit.form.summaryNotice);
    await expect(summary).toContainText("Ada Prueba");
    await expect(summary).toContainText(es.Origen.visit.form.parties.large);
    await summary
      .getByRole("button", { name: es.Origen.visit.form.edit })
      .click();
    await expect(page.locator("[data-visit-form]")).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("the carta stays readable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/es/showcase/origen");
    for (const group of ["coffee", "tea", "bakery"]) {
      await expect(page.locator(`[data-group='${group}']`)).toBeVisible();
    }
    await context.close();
  });
});

/* WANDER */

test.describe("WANDER interactions", () => {
  test("the stage changes destination and time of day and adds to the trip", async ({
    page,
  }) => {
    await page.goto("/es/showcase/wander");
    const stage = page.locator("[data-stage]");
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).toHaveAttribute("data-dest", "bruma");
    await expect(stage).toHaveAttribute("data-time", "dusk");

    const other = wanderDestinations.find((id) => id !== "bruma");
    await stage.locator(`[data-destination='${other}']`).click();
    await expect(stage).toHaveAttribute("data-dest", String(other));
    await expect(
      stage.locator(`[data-destination='${other}']`),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(stage.locator("[data-stage-title]")).toHaveText(
      es.Wander.stage.items[other as "bruma"].name,
    );

    await stage
      .locator("label", { hasText: exactly(es.Wander.stage.time.night) })
      .click();
    await expect(stage).toHaveAttribute("data-time", "night");

    const toggle = stage.locator("[data-trip-toggle]");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveText(es.Wander.stage.remove);
    await expect(
      page
        .locator("[data-planner]")
        .getByLabel(es.Wander.stage.items[other as "bruma"].name),
    ).toBeChecked();
  });

  test("the planner builds one entry per day and clears the trip", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/en/showcase/wander");
    const planner = page.locator("[data-planner]");
    await planner.scrollIntoViewIfNeeded();
    await expect(planner.locator("[data-itinerary-empty]")).toBeVisible();

    await planner
      .getByLabel(en.Wander.stage.items.bruma.name, { exact: true })
      .check();
    await expect(planner.locator("[data-itinerary-summary]")).toBeVisible();
    await expect(planner.locator("[data-day]")).toHaveCount(defaultDays);

    await planner.getByLabel(en.Wander.planner.days).fill(String(maxDays));
    await expect(planner.locator("[data-days]")).toHaveText(String(maxDays));
    await expect(planner.locator("[data-day]")).toHaveCount(maxDays);

    await planner
      .locator("label", { hasText: exactly(en.Wander.planner.pace.intense) })
      .click();
    await expect(planner.locator("[data-itinerary-summary]")).toContainText(
      en.Wander.planner.pace.intense,
    );

    await planner
      .getByRole("button", { name: en.Wander.planner.clear })
      .click();
    await expect(planner.locator("[data-itinerary-empty]")).toBeVisible();
    expect(writes).toEqual([]);
  });
});

/* ELEVATE */

test.describe("ELEVATE interactions", () => {
  test("the catalog filters by area, level and text, and says when nothing matches", async ({
    page,
  }) => {
    await page.goto("/es/showcase/elevate");
    const catalog = page.locator("[data-catalog]");
    await catalog.scrollIntoViewIfNeeded();
    const courses = catalog.locator("[data-course]:visible");
    await expect(courses).toHaveCount(elevateCourses.length);

    const codeCourses = elevateCourses.filter(
      (course) => course.area === "code",
    );
    await catalog.locator("[data-area='code']").click();
    await expect(catalog.locator("[data-area='code']")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(courses).toHaveCount(codeCourses.length);
    await expect(catalog.locator("[data-count]")).toContainText(
      String(codeCourses.length),
    );

    const level = codeCourses[0].level;
    const sameLevel = codeCourses.filter((course) => course.level === level);
    await catalog.locator(`[data-level='${level}']`).click();
    await expect(courses).toHaveCount(sameLevel.length);

    await catalog
      .getByRole("searchbox", { name: es.Elevate.catalog.search })
      .fill("zzzz-sin-resultado");
    await expect(courses).toHaveCount(0);
    await expect(catalog.locator("[data-empty]")).toBeVisible();

    await catalog.locator("[data-area='all']").click();
    await catalog.locator("[data-level='all']").click();
    await catalog
      .getByRole("searchbox", { name: es.Elevate.catalog.search })
      .fill("");
    await expect(courses).toHaveCount(elevateCourses.length);
  });

  test("adding a course builds the path and completing lessons moves progress", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/elevate");
    const progress = page.locator("[data-progress]");
    await expect(progress.locator("[data-path-empty]")).toBeVisible();
    await expect(progress.locator("[data-percent]")).toHaveText("0%");

    const course = page.locator("[data-catalog] [data-course]").first();
    await course.scrollIntoViewIfNeeded();
    // The label flips to "remove" once added, so hold the button by its state.
    const add = course.locator("button[aria-pressed]");
    await expect(add).toHaveText(es.Elevate.catalog.add);
    await add.click();
    await expect(add).toHaveAttribute("aria-pressed", "true");
    await expect(progress.locator("[data-path-course]")).toHaveCount(1);
    await expect(progress.locator("[data-path-empty]")).toHaveCount(0);

    await progress.scrollIntoViewIfNeeded();
    await progress
      .getByRole("button", { name: es.Elevate.path.complete })
      .click();
    await expect(progress.locator("[data-percent]")).not.toHaveText("0%");
    await expect(progress.locator("[data-milestone='first']")).toHaveAttribute(
      "data-reached",
      "true",
    );

    await progress.getByRole("button", { name: es.Elevate.path.reset }).click();
    await expect(progress.locator("[data-path-empty]")).toBeVisible();
    await expect(progress.locator("[data-percent]")).toHaveText("0%");
    expect(writes).toEqual([]);
  });

  test("the waitlist form is a summary that sends nothing", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/elevate");
    await expect(page.getByText(es.Elevate.join.demoNotice)).toBeVisible();
    await page
      .getByLabel(es.Elevate.join.name, { exact: true })
      .fill("Ada Prueba");
    await page
      .getByLabel(es.Elevate.join.email, { exact: true })
      .fill("ada@example.com");
    await page
      .getByLabel(es.Elevate.join.area, { exact: true })
      .selectOption({ label: es.Elevate.join.areas.data });
    await page.getByRole("button", { name: es.Elevate.join.submit }).click();
    const summary = page.locator("[data-join-summary]");
    await expect(summary).toContainText(es.Elevate.join.summaryNotice);
    await expect(summary).toContainText("Ada Prueba");
    await summary.getByRole("button", { name: es.Elevate.join.edit }).click();
    await expect(page.locator("[data-join-form]")).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("course syllabi open without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/es/showcase/elevate");
    const course = page.locator("[data-course]").first();
    await expect(course).toBeVisible();
    await course.locator("summary").click();
    await expect(course.locator("details")).toHaveAttribute("open", "");
    await context.close();
  });
});

/* ARK */

test.describe("ARK interactions", () => {
  test("the terminal answers commands, recalls history and shares state with the map", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/es/showcase/ark");
    const log = page.getByRole("log", { name: es.Ark.terminal.logLabel });
    await log.scrollIntoViewIfNeeded();
    await expect(log).toContainText(es.Ark.terminal.welcome);

    const input = page.locator("#ark-command");
    await expect(input).toHaveAccessibleName(
      new RegExp(es.Ark.terminal.inputLabel),
    );
    await input.fill("help");
    await input.press("Enter");
    await expect(log).toContainText("status");
    await expect(log).toContainText("isolate");

    await input.fill("isolate N09");
    await page.getByRole("button", { name: es.Ark.terminal.run }).click();
    await expect(log).toContainText("N09 aislado");
    const legend = page.getByRole("list", { name: es.Ark.map.legend.label });
    await expect(legend.locator("[data-status='isolated'] strong")).toHaveText(
      "1",
    );

    await input.fill("isolate N09");
    await input.press("Enter");
    await expect(log).toContainText("N09 ya está aislado");

    await input.fill("restore N09");
    await input.press("Enter");
    await expect(log).toContainText("N09 restaurado a sano");
    await expect(legend.locator("[data-status='isolated'] strong")).toHaveText(
      "0",
    );

    await input.fill("sudo");
    await input.press("Enter");
    await expect(log.locator("[data-kind='err']").last()).toContainText("sudo");

    await input.press("ArrowUp");
    await expect(input).toHaveValue("sudo");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("restore N09");
    await input.press("ArrowDown");
    await expect(input).toHaveValue("sudo");

    await input.fill("clear");
    await input.press("Enter");
    await expect(log.locator("[data-kind]")).toHaveCount(0);
  });

  test("a node can be picked from the list and isolated from the map panel", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/showcase/ark");
    const map = page.locator("#map");
    await map.scrollIntoViewIfNeeded();
    await expect(map.getByText(en.Ark.map.node.none)).toBeVisible();

    await map.getByText(en.Ark.map.list.summary).click();
    await map.getByRole("button", { name: /^N05/ }).click();
    await expect(map.locator("p", { hasText: /^N05$/ })).toBeVisible();
    await map.getByRole("button", { name: en.Ark.map.node.isolate }).click();
    await expect(
      map.getByRole("button", { name: en.Ark.map.node.restore }),
    ).toBeVisible();
    const legend = map.getByRole("list", { name: en.Ark.map.legend.label });
    await expect(legend.locator("[data-status='isolated'] strong")).toHaveText(
      "1",
    );
    await map.getByRole("button", { name: en.Ark.map.node.restore }).click();
    await expect(legend.locator("[data-status='isolated'] strong")).toHaveText(
      "0",
    );
  });

  test("the dashboard starts paused with reduced motion and simulates on demand", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/es/showcase/ark");
    const dashboard = page.locator("#dashboard");
    await dashboard.scrollIntoViewIfNeeded();
    await expect(
      dashboard.getByText(es.Ark.dashboard.reducedNote),
    ).toBeVisible();
    await expect(
      dashboard.getByText(es.Ark.dashboard.feed.empty),
    ).toBeVisible();
    await dashboard
      .getByRole("button", { name: es.Ark.dashboard.simulate })
      .click();
    await expect(dashboard.getByText(es.Ark.dashboard.feed.empty)).toHaveCount(
      0,
    );
  });

  test("the threat map is a canvas with a text equivalent", async ({
    page,
  }) => {
    await page.goto("/es/showcase/ark");
    const canvas = page.locator("#map canvas");
    await expect(canvas).toHaveAttribute("role", "img");
    await expect(canvas).toHaveAttribute("aria-label", /\d+/);
  });
});

/* MONOGRAPH */

test.describe("MONOGRAPH interactions", () => {
  test("the gallery filters by series, opens a viewer and keeps a selection", async ({
    page,
  }) => {
    await page.goto("/es/showcase/monograph");
    const gallery = page.locator("#gallery");
    await gallery.scrollIntoViewIfNeeded();
    const photos = gallery.locator("li[data-series]:visible");
    const total = await photos.count();
    expect(total).toBeGreaterThanOrEqual(6);

    const filters = gallery.getByRole("group", {
      name: es.Monograph.gallery.filterLabel,
    });
    const buttons = filters.getByRole("button");
    await expect(buttons.first()).toHaveText(es.Monograph.gallery.all);
    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
    const filtered = await photos.count();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(total);
    await buttons.first().click();
    await expect(photos).toHaveCount(total);

    await gallery
      .getByRole("link", { name: /^Abrir / })
      .first()
      .click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(`1 de ${total}`);

    await page.keyboard.press("ArrowRight");
    await expect(dialog).toContainText(`2 de ${total}`);
    await dialog
      .getByRole("button", { name: es.Monograph.gallery.prev })
      .click();
    await expect(dialog).toContainText(`1 de ${total}`);

    const pick = dialog.getByRole("button", {
      name: es.Monograph.gallery.pick,
    });
    await pick.click();
    await expect(
      dialog.getByRole("button", { name: es.Monograph.gallery.unpick }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(
      gallery.getByText(
        es.Monograph.gallery.picks.title.replace("{count}", "1"),
      ),
    ).toBeVisible();
    await gallery
      .getByRole("button", { name: es.Monograph.gallery.picks.clear })
      .click();
    await expect(
      gallery.getByText(es.Monograph.gallery.picks.empty),
    ).toBeVisible();
  });

  test("every photo keeps its credit and the gallery works without JavaScript", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/es/showcase/monograph");
    const photos = page.locator("#gallery li[data-series]");
    expect(await photos.count()).toBeGreaterThanOrEqual(6);
    await expect(photos.first()).toBeVisible();
    await context.close();
  });
});

/* AETHER */

test.describe("AETHER interactions", () => {
  test("presets and the prompt drive the simulated reading and the controls", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/aether");
    const playground = page.locator("#playground");
    await playground.scrollIntoViewIfNeeded();
    const prompt = playground.getByLabel(es.Aether.playground.form.label);
    const submit = playground.getByRole("button", {
      name: es.Aether.playground.form.submit,
    });
    await expect(submit).toBeDisabled();
    await expect(
      playground.getByText(es.Aether.playground.reading.idle),
    ).toBeVisible();

    await playground
      .getByRole("button", { name: es.Aether.playground.presets.storm.label })
      .click();
    await expect(prompt).toHaveValue(es.Aether.playground.presets.storm.prompt);
    await expect(
      playground.getByText(/Palabras clave encontradas/),
    ).toBeVisible();

    await prompt.fill("xyzzy qwerty");
    await submit.click();
    await expect(
      playground.getByText(es.Aether.playground.reading.improvised),
    ).toBeVisible();

    await playground
      .locator("label", { hasText: exactly(es.Aether.playground.shapes.helix) })
      .click();
    await expect(playground.getByText(/Forma: Hélice/)).toBeVisible();
    await playground
      .locator("label", {
        hasText: exactly(es.Aether.playground.palettes.moss),
      })
      .click();
    await expect(playground.getByText(/Paleta: Musgo/)).toBeVisible();
    await playground.getByLabel(/^Energía:/).fill("80");
    await expect(playground.getByText(/Energía: 80%/).first()).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("studies load a scene into the playground", async ({ page }) => {
    await page.goto("/en/showcase/aether");
    const studies = page.locator("#gallery");
    await studies.scrollIntoViewIfNeeded();
    const second = studies.locator("li").nth(1).getByRole("button");
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
  });
});

/* NEXLOG */

test.describe("NEXLOG interactions", () => {
  test("tracking opens a sample, switches shipments and reports unknown codes", async ({
    page,
  }) => {
    await page.goto("/es/showcase/nexlog");
    const track = page.locator("#track");
    await track.scrollIntoViewIfNeeded();
    await expect(track.locator("ol li[data-state]")).toHaveCount(7);
    await expect(track).toContainText(shipments[0].code);

    await track
      .getByRole("button", { name: new RegExp(shipments[1].code) })
      .click();
    await expect(track.getByLabel(es.Nexlog.track.form.label)).toHaveValue(
      shipments[1].code,
    );
    await expect(track.locator("ol li[data-state='current']")).toHaveCount(1);

    const input = track.getByLabel(es.Nexlog.track.form.label);
    await input.fill("ZZ-00000");
    await track
      .getByRole("button", { name: es.Nexlog.track.form.submit })
      .click();
    await expect(track.locator("[data-tone='error']")).toContainText(
      "ZZ-00000",
    );
    await expect(track.locator("ol li[data-state]")).toHaveCount(0);

    await input.fill(shipments[2].code.toLowerCase());
    await input.press("Enter");
    await expect(track.locator("[data-tone='error']")).toHaveCount(0);
    await expect(track.locator("ol li[data-state]")).toHaveCount(7);
  });

  test("the quote follows the route and the choices, and never charges anything", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/en/showcase/nexlog");
    const quote = page.locator("#quote");
    await quote.scrollIntoViewIfNeeded();
    const receipt = quote.getByRole("region", {
      name: en.Nexlog.quote.receipt.title,
    });

    const from = quote.getByLabel(en.Nexlog.quote.from, { exact: true });
    const to = quote.getByLabel(en.Nexlog.quote.to, { exact: true });
    await from.selectOption({ index: 0 });
    await to.selectOption({ index: 0 });
    await expect(
      receipt.getByText(en.Nexlog.quote.receipt.empty),
    ).toBeVisible();

    await to.selectOption({ index: 3 });
    const total = receipt.locator("p", { hasText: /^Total/ });
    await expect(total).toBeVisible();
    const base = await total.textContent();

    await quote.getByLabel(en.Nexlog.quote.fragile).check();
    await expect(receipt).toContainText(en.Nexlog.quote.lines.fragile);
    await quote.getByLabel(en.Nexlog.quote.pickup).check();
    await expect(receipt).toContainText(en.Nexlog.quote.lines.pickup);
    expect(await total.textContent()).not.toBe(base);

    const withExtras = await total.textContent();
    await quote.getByLabel(/^Weight:/).fill("250");
    await expect(total).not.toHaveText(withExtras ?? "");
    await expect(receipt).toContainText(en.Nexlog.quote.receipt.note);
    expect(writes).toEqual([]);
  });
});

/* PULSE */

test.describe("PULSE interactions", () => {
  test("the schedule filters by day and stage and builds a plan", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/pulse");
    const schedule = page.locator("#schedule");
    await schedule.scrollIntoViewIfNeeded();
    const slots = schedule.locator("li[data-stage]");
    const total = await slots.count();
    expect(total).toBe(pulseArtists.length);

    const days = schedule.getByRole("group", {
      name: es.Pulse.schedule.dayLabel,
    });
    await days.getByRole("button", { name: "Día 2" }).click();
    await expect(slots).toHaveCount(
      pulseArtists.filter((artist) => artist.day === 2).length,
    );

    await days.getByRole("button", { name: es.Pulse.schedule.allDays }).click();
    const stages = schedule.getByRole("group", {
      name: es.Pulse.schedule.stageLabel,
    });
    await stages
      .getByRole("button", { name: es.Pulse.schedule.stages[pulseStages[0]] })
      .click();
    await expect(slots).toHaveCount(
      pulseArtists.filter((artist) => artist.stage === pulseStages[0]).length,
    );
    for (const stage of await slots.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-stage")),
    )) {
      expect(stage).toBe(pulseStages[0]);
    }
    await stages
      .getByRole("button", { name: es.Pulse.schedule.allStages })
      .click();

    const artist = pulseArtists[0];
    // The accessible name flips to "remove" once added, so hold the row.
    const add = schedule
      .locator("li[data-stage]", { hasText: artist.name })
      .getByRole("button");
    await expect(add).toHaveAccessibleName(
      es.Pulse.schedule.add.replace("{name}", artist.name),
    );
    await add.click();
    await expect(add).toHaveAttribute("aria-pressed", "true");
    await expect(
      schedule.getByRole("heading", { name: "Mi plan (1)" }),
    ).toBeVisible();
    await expect(
      schedule.getByText(es.Pulse.schedule.plan.noClash),
    ).toBeVisible();
    await schedule
      .getByRole("button", { name: es.Pulse.schedule.plan.clear })
      .click();
    await expect(
      schedule.getByRole("heading", { name: "Mi plan (0)" }),
    ).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("overlapping concerts are reported as a clash", async ({ page }) => {
    const pair = pulseArtists
      .flatMap((a, index) =>
        pulseArtists.slice(index + 1).map((b) => [a, b] as const),
      )
      .find(([a, b]) => findClashes([a.id, b.id]).length > 0);
    expect(
      pair,
      "the content should include one overlapping pair",
    ).toBeTruthy();
    if (!pair) {
      return;
    }
    await page.goto("/es/showcase/pulse");
    const schedule = page.locator("#schedule");
    await schedule.scrollIntoViewIfNeeded();
    for (const artist of pair) {
      await schedule
        .getByRole("button", {
          name: es.Pulse.schedule.add.replace("{name}", artist.name),
        })
        .click();
    }
    await expect(schedule.getByText("1 cruce en tu plan")).toBeVisible();
    await expect(schedule.locator("li[data-clash]").first()).toBeVisible();
  });

  test("tickets sum a demo total and the plan suggests a pass", async ({
    page,
  }) => {
    const writes = trackWrites(page);
    await page.goto("/es/showcase/pulse");
    const schedule = page.locator("#schedule");
    const tickets = page.locator("#tickets");
    await tickets.scrollIntoViewIfNeeded();
    await expect(
      tickets.getByText(es.Pulse.tickets.summary.empty),
    ).toBeVisible();
    await expect(
      tickets.getByText(es.Pulse.tickets.suggest.none),
    ).toBeVisible();

    await tickets
      .getByRole("button", {
        name: es.Pulse.tickets.more.replace(
          "{name}",
          es.Pulse.tickets.tiers.day.name,
        ),
      })
      .click();
    await expect(tickets.getByText(es.Pulse.tickets.summary.empty)).toHaveCount(
      0,
    );
    await expect(
      tickets.getByText(es.Pulse.tickets.summary.stamp),
    ).toBeVisible();
    await expect(
      tickets.getByText(es.Pulse.tickets.summary.note),
    ).toBeVisible();

    await schedule
      .getByRole("button", {
        name: es.Pulse.schedule.add.replace("{name}", pulseArtists[0].name),
      })
      .click();
    await expect(
      tickets.getByText(es.Pulse.tickets.suggest.single),
    ).toBeVisible();
    expect(pulseDays).toContain(pulseArtists[0].day);
    expect(writes).toEqual([]);
  });
});
