import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (window.top !== window) return;
    sessionStorage.setItem("forasak.subscription.prompted", "1");
    localStorage.setItem("forasak.cookie-consent", "rejected");
  });
});

for (const width of [390, 1366]) {
  test(`deck travels across the viewport and restores at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({
      reducedMotion: "no-preference",
      colorScheme: "light",
    });
    await page.goto("/?lang=ar");
    const stage = page.locator(".running");
    const track = page.locator("[data-fs-pain-track]");
    await expect(stage).toBeVisible();
    await page.getByRole("switch").click();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const range = await stage.evaluate((e) => [
      e.getBoundingClientRect().top + scrollY,
      e.clientHeight - innerHeight,
    ]);
    const move = async (fraction: number) =>
      page.evaluate(
        (y) => window.scrollTo(0, y),
        range[0] + fraction * range[1],
      );
    await move(0);
    await expect
      .poll(() => track.evaluate((e) => e.getBoundingClientRect().left))
      .toBeGreaterThanOrEqual(width);
    await move(1);
    await expect
      .poll(() => track.evaluate((e) => e.getBoundingClientRect().right))
      .toBeLessThanOrEqual(0);
    await move(0.5);
    const previous = await page.evaluate(() => window.scrollY);
    await page.reload();
    await expect(stage).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(previous);
    await page.locator(".switches button").first().click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const collision = await page.locator("main h1 span").evaluate((el) => {
      const title = el.getBoundingClientRect();
      const copy = document
        .querySelectorAll("[data-fs-hero-copy]")[1]
        .getBoundingClientRect();
      return (
        title.right > innerWidth ||
        (title.right > copy.left && title.bottom > copy.top)
      );
    });
    expect(collision).toBe(false);
  });
}

test("reduced motion leaves all four problem cards in normal flow", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-fs-pain-card]")).toHaveCount(4);
  await expect(page.locator(".running")).toHaveCount(0);
  await expect(page.locator("footer .socials a")).toHaveCount(4);
  await page.locator(".rights a").click();
  await expect(page.locator("main h1")).toHaveText("حقوق النشر");
});

test("navigation ignores small movements and returns on pause or reversal", async ({
  page,
}) => {
  await page.goto("/?lang=en");
  await expect(page.locator(".running")).toBeVisible();
  const header = page.locator(".theme-page > header");
  await page.evaluate(() => window.scrollTo(0, 210));
  await expect(header).toHaveAttribute("data-away", "true");
  await expect(header).not.toHaveAttribute("data-away", "true");
  await page.evaluate(() => window.scrollBy(0, 12));
  await expect(header).not.toHaveAttribute("data-away", "true");
  await page.evaluate(() => window.scrollBy(0, 100));
  await expect(header).toHaveAttribute("data-away", "true");
  await page.evaluate(() => window.scrollBy(0, -20));
  await expect(header).not.toHaveAttribute("data-away", "true", {
    timeout: 400,
  });
});

for (const width of [390, 1366]) {
  test(`deck moves continuously and lets readers select a card at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/?lang=ar");
    const story = page.locator(".running");
    await expect(story).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const track = page.locator("[data-fs-pain-track]");
    const [top, distance] = await story.evaluate((el) => [
      el.getBoundingClientRect().top + scrollY,
      el.clientHeight - innerHeight,
    ]);
    expect(distance).toBeLessThan(width === 390 ? 1250 : 2350);
    for (const fraction of [0.25, 0.5, 0.75]) {
      await page.evaluate((y) => scrollTo(0, y), top + distance * fraction);
      await expect
        .poll(() =>
          track.evaluate(
            (el, f) =>
              Math.abs(
                el.getBoundingClientRect().left -
                  (innerWidth + 48 - f * (el.scrollWidth + innerWidth + 96)),
              ),
            fraction,
          ),
        )
        .toBeLessThan(6);
    }
    const button = page.locator(".deck-index button").first();
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "step");
    await expect
      .poll(() =>
        page
          .locator("[data-fs-pain-card]")
          .first()
          .evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return Math.abs(rect.x + rect.width / 2 - innerWidth / 2);
          }),
      )
      .toBeLessThan(5);
  });
}

test("failed collection loads can be retried without navigating", async ({
  page,
}) => {
  let failed = true;
  await page.route("**/api/v1/team", (route) =>
    route.fulfill(failed ? { status: 503, json: {} } : { json: [] }),
  );
  await page.goto("/team?lang=en");
  await expect(page.locator(".load-state button")).toBeVisible();
  failed = false;
  await page.locator(".load-state button").click();
  await expect(page.locator(".load-state")).toContainText(
    "Nothing has been published",
  );
});

for (const [width, lang] of [[390, "ar"], [1366, "en"]] as const) {
  test(`community header and journey controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?lang=" + lang);
    const header = page.locator("header").first();
    await expect(header.locator(".brand-window img")).toBeVisible();
    await expect(header.locator(".glass-nav > a")).toHaveText("");
    if (width < 640) await header.getByLabel("Open menu").click();
    await expect(header.getByText(lang === "ar" ? "انضم للمجتمع" : "Join the community", { exact: true }).last()).toBeVisible();
    if (width < 640) await header.getByLabel("Open menu").click();
    await expect(page.locator(".verb-strip, footer h2")).toHaveCount(0);
    await page.getByRole("button", { name: lang === "ar" ? "اكتشف الخطوات" : "Explore the steps" }).click();
    await expect(page.locator("#journey-steps")).toBeInViewport();
    await page.getByRole("button", { name: lang === "ar" ? "العودة لأعلى الصفحة" : "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });
}
