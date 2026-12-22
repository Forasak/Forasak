import { expect, test } from "@playwright/test";

for (const [width, lang, height] of [
  [390, "ar", 820],
  [1339, "ar", 532],
  [1366, "en", 820],
] as const) {
  test(`bridge navigation and reading order at ${width}px`, async ({
    page,
  }) => {
    await page.addInitScript(() =>
      sessionStorage.setItem("forasak.subscription.prompted", "1"),
    );
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/?lang=" + lang);
    const bridge = page.locator(".is-crossing");
    await expect(bridge).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await bridge.evaluate((el) => el.scrollIntoView({ block: "start" }));
    const slides = bridge.locator("article");
    for (const index of [3, 1, 0]) {
      const button = bridge.locator("button").nth(index);
      await button.click();
      await expect(button).toHaveAttribute("aria-current", "step");
      await expect(slides.nth(index)).toBeVisible();
      await expect(bridge.locator("article:visible")).toHaveCount(1);
    }
    await expect(
      page.locator("footer .credit a").filter({ hasText: "Abdo Al Adawy" }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/abdo-al-adawy");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".is-crossing")).toHaveCount(0);
    await expect(page.locator(".chapters article:visible")).toHaveCount(4);
  });
}
test("newsletter opens after a delay, restores scrolling and respects dismissal", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("forasak.cookie-consent", "rejected"),
  );
  await page.goto("/?lang=en");
  await expect(page.locator(".running")).toBeVisible();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCount(0);
  await expect(dialog).toBeVisible({ timeout: 11000 });
  await expect(dialog).toContainText("Subscribe to Forasak");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(
    await page.evaluate(
      () =>
        Number(localStorage.getItem("forasak.subscription.dismissedUntil")) -
        Date.now(),
    ),
  ).toBeGreaterThan(6 * 86400000);
  await page.mouse.wheel(0, 450);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
});
test("server discovery is bilingual and private pages are not indexed", async ({
  request,
}) => {
  test.skip(
    process.env.FORASAK_TEST_PUBLISHED !== "1",
    "Requires the built frontend served by ASP.NET",
  );
  const page = await request.get("/experience?lang=en");
  expect(page.status()).toBe(200);
  const html = await page.text();
  expect(html).toContain('lang="en" dir="ltr"');
  expect(html).toContain('hreflang="ar"');
  expect(html).toContain("application/ld+json");
  expect(html).toContain("Abdo Al Adawy");
  expect(html).toContain("Know yourself");
  expect(html).toContain("ScrollTrigger");
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    "/experience?lang=en",
  );
  expect((await request.get("/admin")).headers()["x-robots-tag"]).toContain(
    "noindex",
  );
  expect((await request.get("/team/does-not-exist-12345")).status()).toBe(404);
});

test("bridge builds in both directions on short laptop screens", async ({page}) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("forasak.subscription.prompted", "1");
    localStorage.setItem("forasak.cookie-consent", "rejected");
  });
  await page.setViewportSize({width: 1357, height: 562});
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?lang=ar");
  const bridge = page.locator(".is-crossing");
  await expect(bridge).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const step of [0, 1, 2, 3, 1]) {
    await bridge.evaluate((section, index) => {
      const start = section.getBoundingClientRect().top + scrollY;
      const distance = section.clientHeight - innerHeight;
      scrollTo(0, start + distance * index / 3 + 1);
    }, step);
    await expect(bridge.locator("article").nth(step)).toBeVisible();
    await expect(bridge.locator(".bridge-span:visible")).toHaveCount(step + 1);
  }
});

test("idle rotation accelerates and one click beats wheel inertia", async ({page}) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("forasak.subscription.prompted", "1");
    localStorage.setItem("forasak.cookie-consent", "rejected");
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?lang=en");
  await expect(page.locator(".is-crossing")).toBeVisible();
  const wheel = page.locator(".sun-spokes");
  await wheel.evaluate(e => e.scrollIntoView({block: "center"}));
  const rate = () => wheel.evaluate(e => e.getAnimations()[0]?.playbackRate);
  await expect.poll(rate).toBe(1);
  const top = page.getByRole("button", { name: "Back to top" });
  await top.hover();
  await page.mouse.wheel(0, 420);
  await expect.poll(rate).toBeGreaterThan(1.1);
  await top.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect.poll(rate).toBe(1);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
