import { expect, test } from "@playwright/test";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { experiences } from "../src/content/experiences";

/**
 * Shared checks for the nine showcases added after AUREN, NŌRA, VOLTAGE and
 * ORBIT (which have their own specs): metadata, isolation, navigation, menu,
 * no-JavaScript and reduced-motion behavior. Interactions live in
 * showcase-interactions.spec.ts.
 */

const locales = [
  ["es", es],
  ["en", en],
] as const;

const brands = [
  { slug: "origen", key: "Origen", link: "menu" },
  { slug: "wander", key: "Wander", link: "destinations" },
  { slug: "elevate", key: "Elevate", link: "catalog" },
  { slug: "ark", key: "Ark", link: "map" },
  { slug: "monograph", key: "Monograph", link: "series" },
  { slug: "aether", key: "Aether", link: "playground" },
  { slug: "nexlog", key: "Nexlog", link: "track" },
  { slug: "pulse", key: "Pulse", link: "lineup" },
] as const;

/** Every brand's `nav` block is a flat map of label strings. */
function navOf(key: (typeof brands)[number]["key"]) {
  return es[key].nav as Record<string, string>;
}

function fontPattern(slug: string) {
  const entry = experiences.find((experience) => experience.slug === slug);
  if (!entry) {
    throw new Error(`Unknown experience ${slug}`);
  }
  const first = (name: string) => name.split(" ")[0];
  return new RegExp(`${first(entry.fonts.display)}|${first(entry.fonts.text)}`);
}

for (const brand of brands) {
  const entry = experiences.find(
    (experience) => experience.slug === brand.slug,
  );

  test.describe(`${brand.key} showcase`, () => {
    test("renders in both languages with its own metadata", async ({
      page,
    }) => {
      for (const [locale, messages] of locales) {
        await page.goto(`/${locale}/showcase/${brand.slug}`);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page).toHaveTitle(
          `${entry?.brand} · ${messages.Experiences.items[brand.slug].tagline}`,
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
          page.locator("meta[property='og:site_name']"),
        ).toHaveAttribute("content", entry?.brand ?? "");
        await expect(
          page.locator("meta[property='og:locale']"),
        ).toHaveAttribute("content", locale === "es" ? "es_PE" : "en_US");
        await expect(
          page.getByText(messages[brand.key].demo.label),
        ).toBeVisible();
        await expect(
          page.getByRole("link", { name: messages[brand.key].demo.back }),
        ).toHaveAttribute("href", `/${locale}/experiences/${brand.slug}`);
      }
    });

    test("is isolated from the portfolio shell, theme and other brands", async ({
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

      const roots = await page.evaluate(() =>
        Array.from(document.querySelectorAll("[data-brand]")).map((node) =>
          node.getAttribute("data-brand"),
        ),
      );
      expect(roots).toEqual([brand.slug]);

      const styles = await page.evaluate((slug) => {
        const heading = document.querySelector("h1");
        const root = document.querySelector(`[data-brand='${slug}']`);
        return {
          headingFont: heading ? getComputedStyle(heading).fontFamily : "",
          background: root ? getComputedStyle(root).backgroundColor : "",
          bodyMargin: getComputedStyle(document.body).margin,
        };
      }, brand.slug);
      expect(styles.headingFont).toMatch(fontPattern(brand.slug));
      expect(styles.background).not.toBe("rgba(0, 0, 0, 0)");
      expect(styles.bodyMargin).toBe("0px");
    });

    test("loads only its own stylesheet and fonts", async ({
      page,
      request,
    }) => {
      await page.goto(`/es/showcase/${brand.slug}`);
      const hrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll("link[rel='stylesheet']")).map(
          (link) => (link as HTMLLinkElement).href,
        ),
      );
      expect(hrefs.length).toBeGreaterThan(0);
      let css = "";
      for (const href of hrefs) {
        const response = await request.get(href);
        expect(response.status(), href).toBe(200);
        css += await response.text();
      }
      for (const other of experiences) {
        if (other.slug !== brand.slug) {
          expect(css, `${brand.slug} css leaks ${other.slug}`).not.toContain(
            `--font-${other.slug}-`,
          );
        }
      }
      // One brand's styles are around 15-35 KB; twelve would exceed 250 KB.
      expect(css.length).toBeLessThan(120_000);
    });

    test("portfolio pages do not load this brand's fonts or styles", async ({
      page,
      request,
    }) => {
      for (const path of ["/es/experiences", `/es/experiences/${brand.slug}`]) {
        await page.goto(path);
        const html = await page.content();
        expect(html).not.toContain(`font-${brand.slug}`);
        await expect(page.locator(`[data-brand='${brand.slug}']`)).toHaveCount(
          0,
        );
        const hrefs = await page.evaluate(() =>
          Array.from(document.querySelectorAll("link[rel='stylesheet']")).map(
            (link) => (link as HTMLLinkElement).href,
          ),
        );
        for (const href of hrefs) {
          const css = await (await request.get(href)).text();
          expect(css).not.toContain(`--font-${brand.slug}-`);
        }
      }
    });

    test("language switch keeps the same showcase", async ({ page }) => {
      await page.goto(`/es/showcase/${brand.slug}`);
      const language = page.getByRole("navigation", {
        name: navOf(brand.key).language,
      });
      await expect(language.getByRole("link", { name: "ES" })).toHaveAttribute(
        "aria-current",
        "true",
      );
      await language.getByRole("link", { name: "EN" }).click();
      await expect(page).toHaveURL(new RegExp(`/en/showcase/${brand.slug}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator("h1")).toHaveCount(1);
    });

    test("creative case documents the brand and says it is fictional", async ({
      page,
    }) => {
      for (const [locale, messages] of locales) {
        await page.goto(`/${locale}/experiences/${brand.slug}`);
        await expect(
          page.getByRole("heading", { level: 1, name: entry?.brand }),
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

    test("mobile menu collapses, closes with Escape and nothing overflows", async ({
      page,
    }) => {
      const nav = navOf(brand.key);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/es/showcase/${brand.slug}`);

      const toggle = page.getByRole("button", { name: nav.open, exact: true });
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      const link = page
        .getByRole("navigation", { name: nav.label })
        .getByRole("link", { name: nav[brand.link] });
      await expect(link).toBeHidden();

      await toggle.click();
      await expect(
        page.getByRole("button", { name: nav.close, exact: true }),
      ).toHaveAttribute("aria-expanded", "true");
      await expect(link).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(toggle).toBeFocused();

      await toggle.click();
      await link.click();
      await expect(page).toHaveURL(/#[a-z-]+$/);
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
          .getByRole("navigation", { name: navOf(brand.key).label })
          .getByRole("link", { name: navOf(brand.key)[brand.link] }),
      ).toBeVisible();
      await expect(page.locator("[data-hidden]")).toHaveCount(0);
      await context.close();
    });

    test("reduced motion shows everything and stops infinite animation", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/es/showcase/${brand.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("[data-hidden]")).toHaveCount(0);
      const looping = await page.evaluate(
        () =>
          Array.from(document.querySelectorAll("*")).filter((node) => {
            const style = getComputedStyle(node);
            return (
              style.animationName !== "none" &&
              style.animationIterationCount === "infinite"
            );
          }).length,
      );
      expect(looping).toBe(0);
    });

    test("has no horizontal overflow at phone, tablet and desktop widths", async ({
      page,
    }) => {
      for (const width of [375, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/en/showcase/${brand.slug}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
      }
    });
  });
}
