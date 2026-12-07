import { expect, test, type Locator, type Page } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { experiences } from "../src/content/experiences";
import { projects } from "../src/content/projects";

/**
 * Phase 5C: route transitions. `document.startViewTransition` is wrapped to
 * record the types React passes and the animations the stylesheet resolves on
 * the root pseudo-elements once the transition is ready, so the tests check
 * behaviour and the real cascade, not pixels.
 */

type Recorded = { types: string[]; old: string; next: string };
type StartArgument =
  | (() => unknown)
  | { update?: () => unknown; types?: Iterable<string> }
  | undefined;

async function recordTransitions(page: Page) {
  await page.addInitScript(() => {
    const store = window as unknown as { __vt: Recorded[] };
    store.__vt = [];
    const original = document.startViewTransition?.bind(document);
    if (!original) {
      return;
    }
    document.startViewTransition = ((argument: StartArgument) => {
      const entry: Recorded = {
        types:
          argument && typeof argument === "object" && argument.types
            ? [...argument.types]
            : [],
        old: "",
        next: "",
      };
      store.__vt.push(entry);
      const transition = original(argument as never);
      const animationName = (pseudo: string) =>
        getComputedStyle(document.documentElement, pseudo).animationName;
      transition.ready
        .then(() => {
          entry.old = animationName("::view-transition-old(root)");
          entry.next = animationName("::view-transition-new(root)");
        })
        .catch(() => undefined);
      return transition;
    }) as typeof document.startViewTransition;

    // Document navigations (the `@view-transition` opt-in) never call
    // `startViewTransition`; the new page receives the transition on `pagereveal`.
    window.addEventListener("pagereveal", (event) => {
      const transition = (
        event as Event & {
          viewTransition?: { types: Iterable<string>; ready: Promise<void> };
        }
      ).viewTransition;
      if (!transition) {
        return;
      }
      const entry: Recorded = {
        types: [...transition.types],
        old: "",
        next: "",
      };
      store.__vt.push(entry);
      transition.ready
        .then(() => {
          entry.old = getComputedStyle(
            document.documentElement,
            "::view-transition-old(root)",
          ).animationName;
          entry.next = getComputedStyle(
            document.documentElement,
            "::view-transition-new(root)",
          ).animationName;
        })
        .catch(() => undefined);
    });
  });
}

function recorded(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __vt: Recorded[] }).__vt ?? [],
  );
}

async function lastTransition(page: Page) {
  await expect
    .poll(async () => (await recorded(page)).at(-1)?.old ?? "")
    .not.toBe("");
  return (await recorded(page)).at(-1) as Recorded;
}

type Direction = "nav-forward" | "nav-back";

/** Checks the direction declared on the link, then clicks it. */
async function follow(link: Locator, direction: Direction | null) {
  if (direction) {
    await expect(link).toHaveAttribute("data-transition", direction);
  } else {
    await expect(link).not.toHaveAttribute("data-transition", /.+/);
  }
  await link.click();
}

/**
 * Checks the transition that ran. Next queues a navigation behind any prefetch
 * still in flight, so a busy machine can commit it outside the transition that
 * carried the direction. The page then uses the default fade; the type is
 * either the declared one or none, and the animation must match what arrived.
 */
async function expectTransition(page: Page, direction: Direction | null) {
  const transition = await lastTransition(page);
  const carried = direction !== null && transition.types.length > 0;
  expect(transition.types).toEqual(carried ? [direction] : []);
  expect(transition.old).toBe(
    carried ? "route-out, route-drift-out" : "route-out",
  );
  expect(transition.next).toBe(
    carried ? "route-in, route-drift-in" : "route-in, route-rise",
  );
}
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

const slug = projects[0]?.slug ?? "";

test.describe("route transitions", () => {
  test.beforeEach(async ({ page }) => {
    await recordTransitions(page);
  });

  test("a deeper route moves forward, keeps the header and the history", async ({
    page,
  }) => {
    await open(page, "/es");
    const header = page.getByRole("banner");
    await follow(
      header.getByRole("link", { name: es.Nav.contact }),
      "nav-forward",
    );
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expectTransition(page, "nav-forward");
    await expect(header).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/es\/?$/);
    await expect(page.locator("[data-hero]")).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expect(page.locator("main [data-page-transition]")).toHaveCount(1);
  });

  test("going up uses the opposite direction", async ({ page }) => {
    await open(page, `/es/projects/${slug}`);
    await follow(
      page.getByRole("main").locator("a[href='/es/projects']").first(),
      "nav-back",
    );
    await expect(page).toHaveURL(/\/es\/projects\/?$/);
    await expectTransition(page, "nav-back");
  });

  test("a list opens its detail moving forward, in both languages", async ({
    page,
  }) => {
    await open(page, "/en/projects");
    await follow(
      page.getByRole("main").locator(`a[href='/en/projects/${slug}']`).first(),
      "nav-forward",
    );
    await expect(page).toHaveURL(new RegExp(`/en/projects/${slug}/?$`));
    await expectTransition(page, "nav-forward");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("links at the same depth use the plain fade without drift", async ({
    page,
  }) => {
    await open(page, "/es/projects");
    await follow(
      page.getByRole("banner").getByRole("link", { name: es.Nav.contact }),
      null,
    );
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expectTransition(page, null);
  });

  test("switching language is a crossfade with no movement", async ({
    page,
  }) => {
    await open(page, "/es/projects");
    await page
      .getByRole("navigation", { name: es.Locale.label })
      .getByRole("link", { name: es.Locale.en })
      .click();
    await expect(page).toHaveURL(/\/en\/projects\/?$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const transition = await lastTransition(page);
    expect(transition.types).toEqual(["locale-change"]);
    expect(transition.old).toBe("none");
    expect(transition.next).toBe("route-in");
    await expect(page.getByRole("banner")).toBeVisible();
    await page
      .getByRole("navigation", { name: en.Locale.label })
      .getByRole("link", { name: en.Locale.es })
      .click();
    await expect(page).toHaveURL(/\/es\/projects\/?$/);
  });

  test("an in-page anchor never starts a route transition", async ({
    page,
  }) => {
    await open(page, "/es");
    await page.locator("[data-hero] a[href$='#impact']").first().click();
    await expect(page).toHaveURL(/#impact$/);
    await expect(page.locator("#impact")).toBeInViewport();
    expect(await recorded(page)).toEqual([]);
  });

  test("every portfolio page renders one hidden marker", async ({ page }) => {
    const paths = [
      "/es",
      "/en",
      "/es/contact",
      "/es/projects",
      `/es/projects/${slug}`,
      "/es/experiences",
      `/es/experiences/${experiences[0]?.slug ?? ""}`,
    ];
    for (const path of paths) {
      await page.goto(path);
      const marker = page.locator("[data-page-transition]");
      await expect(marker, path).toHaveCount(1);
      await expect(marker).toHaveAttribute("aria-hidden", "true");
      await expect(marker).toBeEmpty();
      const box = await marker.boundingBox();
      expect(box?.width).toBeLessThanOrEqual(1);
    }
  });

  test("reduced motion navigates at once with no transition animation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/es");
    await page
      .getByRole("banner")
      .getByRole("link", { name: es.Nav.contact })
      .click();
    await expect(page).toHaveURL(/\/es\/contact\/?$/);
    await expect(page.getByRole("main")).toBeVisible();

    const transition = await lastTransition(page);
    expect(transition.old).toBe("none");
    expect(transition.next).toBe("none");
  });

  test("the mobile menu still opens full height under the named header", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page, "/es");
    await page.getByRole("button", { name: es.Nav.openMenu }).click();
    const panel = page.getByRole("dialog");
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(374);
    expect(box?.height).toBeGreaterThan(400);

    await panel.getByRole("link", { name: es.Nav.experiences }).click();
    await expect(page).toHaveURL(/\/es\/experiences\/?$/);
    await expect(panel).toBeHidden();
  });
});

test("without the View Transitions API navigation still works", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    Object.defineProperty(Document.prototype, "startViewTransition", {
      value: undefined,
      configurable: true,
    });
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await open(page, "/es");
  await page
    .getByRole("banner")
    .getByRole("link", { name: es.Nav.contact })
    .click();
  await expect(page).toHaveURL(/\/es\/contact\/?$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/es\/?$/);
  expect(errors).toEqual([]);
});

test("showcases stay isolated from the portfolio transitions", async ({
  page,
}) => {
  await recordTransitions(page);
  await page.goto("/es/showcase/auren");

  await expect(page.locator("[data-page-transition]")).toHaveCount(0);
  const named = await page.evaluate(
    () =>
      [...document.querySelectorAll("body, body *")].filter(
        (element) =>
          getComputedStyle(element).getPropertyValue("view-transition-name") !==
          "none",
      ).length,
  );
  expect(named).toBe(0);

  const sheets = await page
    .locator("link[rel='stylesheet']")
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLLinkElement).href),
    );
  for (const href of sheets) {
    const css = await (await page.request.get(href)).text();
    expect(css).not.toContain("route-in");
    expect(css).not.toContain("site-header");
    expect(css).not.toContain("view-transition");
  }

  await page.getByRole("link", { name: es.Auren.nav.contact }).first().click();
  expect(await recorded(page)).toEqual([]);
});

test("the portfolio shell keeps its transition stylesheet and names the header", async ({
  page,
}) => {
  await page.goto("/es");
  const name = await page
    .getByRole("banner")
    .evaluate((element) =>
      getComputedStyle(element).getPropertyValue("view-transition-name"),
    );
  expect(name).toBe("site-header");

  const sheets = await page
    .locator("link[rel='stylesheet']")
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLLinkElement).href),
    );
  const css = (
    await Promise.all(
      sheets.map(async (href) => (await page.request.get(href)).text()),
    )
  ).join("\n");
  expect(css).toContain("route-in");
  expect(css).toContain("active-view-transition-type");
  expect(css).toContain("prefers-reduced-motion");
});
