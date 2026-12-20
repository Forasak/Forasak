import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const adminEmail = process.env.FORASAK_ADMIN_EMAIL;
const adminPassword = process.env.FORASAK_ADMIN_PASSWORD;
const browserErrors = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
});

test.afterEach(({ page }) => {
  const expectedValidation = page.url().includes("/admin/media");
  const expectedUnavailable = page.url().includes("/contact") || page.url().includes("/support");
  const unexpected = (browserErrors.get(page) ?? []).filter((message) => !message.includes("status of 401 (Unauthorized)") && !(expectedValidation && message.includes("status of 400 (Bad Request)")) && !(expectedUnavailable && message.includes("status of 503 (Service Unavailable)")));
  expect(unexpected).toEqual([]);
});

test.describe("public critical paths", () => {
  test("loads the public app, discovery endpoints, and switches language direction", async ({ page, request, baseURL }) => {
    const robots = await request.get(`${baseURL}/robots.txt`);
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Sitemap:");
    const sitemap = await request.get(`${baseURL}/sitemap.xml`);
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("<urlset");
    await page.goto("/?lang=en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("h1").first()).toBeVisible();

    await page.goto("/?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("h1").first()).toBeVisible();
  });

  test("passes the automated accessibility audit on the public home route", async ({ page }) => {
    await page.goto("/?lang=en");
    await expect(page.locator("h1").first()).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("protects the administration entry point", async ({ page }) => {
    await page.goto("/admin?lang=en");
    await expect(page).toHaveURL(/\/admin\/login\?lang=en/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("rejects invalid administrator credentials without a server error", async ({ page }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(`invalid-${Date.now()}@example.invalid`);
    await page.getByLabel("Password").fill("not-a-real-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toContainText(/unable|invalid|incorrect/i);
    await expect(page).toHaveURL(/\/admin\/login\?lang=en/);
  });

  test("loads the public content search and reports configured contact delivery state", async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem("forasak.subscription.prompted", "1");
      localStorage.setItem("forasak.subscription.dismissedUntil", String(Date.now() + 60 * 60 * 1000));
    });
    await page.goto("/content?lang=en");
    await expect(page.getByRole("heading", { name: "Learn something that moves you closer." })).toBeVisible();
    await page.getByPlaceholder("Search the hub").fill(`no-result-${Date.now()}`);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/content\?.*q=no-result-/);
    await expect(page.getByText("No results yet")).toBeVisible();

    const subscriptionDialog = page.getByRole("dialog");
    if (await subscriptionDialog.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await subscriptionDialog.getByRole("button", { name: "Close" }).click();
    }
    await page.goto("/contact?lang=en");
    await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
    const contactForm = page.locator("form").last();
    await expect(contactForm.locator('input[name="name"]')).toHaveAttribute("required", "");
    await expect(contactForm.locator('input[name="email"]')).toHaveAttribute("required", "");
    await expect(contactForm.locator('textarea[name="message"]')).toHaveAttribute("required", "");
    await contactForm.locator('input[name="name"]').fill("Automated release verification");
    await contactForm.locator('input[name="email"]').fill(`codex-contact-${Date.now()}@example.invalid`);
    await contactForm.locator('input[name="subject"]').fill("Release verification");
    await contactForm.locator('textarea[name="message"]').fill("This is a uniquely identified release verification inquiry.");
    if (await page.getByRole("dialog").isVisible({ timeout: 3_000 }).catch(() => false)) {
      await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    }
    const delivery = page.waitForResponse(r => r.url().endsWith("/api/v1/inquiries") && r.request().method() === "POST");
    await contactForm.getByRole("button", { name: "Send message" }).click();
    const result = await delivery;
    if (result.status() === 200) {
      expect(await result.json()).toMatchObject({ recorded: true, delivery: "sent" });
      await expect(contactForm.getByRole("heading", { name: "Your message is in." })).toBeVisible();
    } else {
      expect([502, 503]).toContain(result.status());
      await expect(page.getByRole("alert")).toContainText(/service|request/i);
    }

    await page.goto("/support?lang=en");
    await expect(page.getByRole("heading", { name: "Support and collaboration" })).toBeVisible();
    await expect(page.getByText("Approved details will appear here once they are provided.").first()).toBeVisible();
  });
});

test.describe("authenticated critical paths", () => {
  test.skip(!adminEmail || !adminPassword, "Set FORASAK_ADMIN_EMAIL and FORASAK_ADMIN_PASSWORD for authenticated browser coverage.");

  test("restores the administrator session after refresh and logs out", async ({ page }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);
    await expect(page.getByRole("heading", { name: "Administration dashboard" })).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);
    await expect(page.getByRole("heading", { name: "Administration dashboard" })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login\?lang=en/);
  });

  test("keeps the administration sidebar visible on desktop and usable on mobile", async ({ page }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);

    const sidebar = page.locator("[data-admin-shell] .admin-sidebar");
    await expect(sidebar).toBeVisible();
    expect((await sidebar.boundingBox())?.width).toBeGreaterThan(250);

    await page.goto("/admin?lang=ar");
    await expect(page.getByRole("heading", { name: "لوحة الإدارة" })).toBeVisible();
    const arabicDesktopBox = await sidebar.boundingBox();
    expect(arabicDesktopBox?.x).toBeGreaterThan(0);
    expect((arabicDesktopBox?.x ?? 0) + (arabicDesktopBox?.width ?? 0)).toBeLessThanOrEqual(1280);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    expect((await sidebar.boundingBox())?.x).toBeGreaterThan(380);
    await page.getByRole("button", { name: "فتح قائمة الإدارة" }).click();
    await expect(sidebar).toBeVisible();
    await page.waitForTimeout(300);
    expect((await sidebar.boundingBox())?.x).toBeLessThan(140);
    await sidebar.getByRole("button", { name: "إغلاق القائمة" }).click();
    await page.waitForTimeout(300);
    expect((await sidebar.boundingBox())?.x).toBeGreaterThan(380);
  });

  test("keeps the Arabic editor panel inside its grid without overflow", async ({ page }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);
    await page.goto("/admin/team/new?lang=ar");
    await expect(page.getByRole("heading", { name: /إضافة سجل/ })).toBeVisible();

    const geometry = await page.evaluate(() => {
      const form = document.querySelector(".admin-editor-form")?.getBoundingClientRect();
      const panel = document.querySelector(".admin-editor-panel")?.getBoundingClientRect();
      const save = [...document.querySelectorAll(".admin-editor-panel button")].find((button) => button.textContent?.includes("حفظ السجل"))?.getBoundingClientRect();
      return { form, panel, save, viewport: window.innerWidth };
    });

    expect(geometry.form).toBeTruthy();
    expect(geometry.panel).toBeTruthy();
    expect(geometry.save).toBeTruthy();
    expect(geometry.panel!.left).toBeGreaterThanOrEqual(0);
    expect(geometry.panel!.right).toBeLessThanOrEqual(geometry.viewport + 1);
    expect(geometry.save!.left).toBeGreaterThanOrEqual(geometry.panel!.left - 1);
    expect(geometry.save!.right).toBeLessThanOrEqual(geometry.panel!.right + 1);
  });

  test("creates a draft, verifies publication isolation, publishes, and archives it", async ({ page, request, baseURL }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);

    const slug = `codex-e2e-${Date.now()}`;
    await page.goto("/admin/content/new?lang=en");
    await page.getByLabel("Slug").fill(slug);
    await page.getByLabel("Arabic title").fill("اختبار تكامل آلي");
    await page.getByLabel("English title").fill("Automated integration record");
    // Summary and body are intentionally omitted: only the localized title is required.
    await page.getByLabel("Status").selectOption("Draft");

    const createResponse = page.waitForResponse((response) => response.url().endsWith("/api/v1/admin/content") && response.request().method() === "POST");
    await page.getByRole("button", { name: "Save record" }).click();
    const created = await (await createResponse).json() as { id: string };
    await expect(page).toHaveURL(/\/admin\/content\?lang=en/);

    const draftResponse = await request.get(`${baseURL}/api/v1/content/${slug}`);
    expect(draftResponse.status()).toBe(404);

    await page.goto(`/admin/content/${created.id}/preview?lang=en`);
    await expect(page.getByText("Protected preview · not public")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Automated integration record", exact: true })).toBeVisible();

    await page.goto(`/admin/content/${created.id}?lang=en`);
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/content\?lang=en/);
    const publishedResponse = await request.get(`${baseURL}/api/v1/content/${slug}`);
    expect(publishedResponse.status()).toBe(200);

    await page.goto(`/admin/content/${created.id}?lang=en`);
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page).toHaveURL(/\/admin\/content\?lang=en/);
    const archivedResponse = await request.get(`${baseURL}/api/v1/content/${slug}`);
    expect(archivedResponse.status()).toBe(404);
    const activity = await page.evaluate(async () => await (await fetch("/api/v1/admin/activity?take=20", { credentials: "include" })).json()) as Array<{ resourceType: string; action: string }>;
    expect(activity.some((event) => event.resourceType === "content" && event.action === "POST")).toBe(true);
  });

  test("creates, publishes, renders, and archives an isolated team profile", async ({ page, request, baseURL }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);

    const slug = `codex-team-${Date.now()}`;
    await page.goto("/admin/team/new?lang=en");
    await page.getByLabel("Slug").fill(slug);
    await page.getByLabel("Arabic name").fill("عضو اختبار آلي");
    await page.getByLabel("English name").fill("Automated team member");
    await page.getByLabel("Arabic role").fill("دور الاختبار");
    await page.getByLabel("English role").fill("Verification role");
    await page.getByLabel("Arabic summary").fill("نبذة اختبارية");
    await page.getByLabel("English summary").fill("A verification profile.");
    await page.getByLabel("Arabic biography").fill("سيرة عضو الاختبار.");
    await page.getByLabel("English biography").fill("Biography for the release verification profile.");
    await page.getByLabel("Arabic quote").fill("نختبر المسار الحقيقي.");
    await page.getByLabel("English quote").fill("We verify the real workflow.");
    await page.getByLabel("Status").selectOption("Draft");

    const createResponse = page.waitForResponse((response) => response.url().endsWith("/api/v1/admin/team") && response.request().method() === "POST");
    await page.getByRole("button", { name: "Save record" }).click();
    const created = await (await createResponse).json() as { id: string };
    await expect(page).toHaveURL(/\/admin\/team\?lang=en/);
    expect((await request.get(`${baseURL}/api/v1/team/${slug}`)).status()).toBe(404);

    await page.goto(`/admin/team/${created.id}?lang=en`);
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/team\?lang=en/);
    expect((await request.get(`${baseURL}/api/v1/team/${slug}`)).status()).toBe(200);

    await page.goto(`/team/${slug}?lang=en`);
    await expect(page.getByRole("heading", { name: "Automated team member" })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}/team/${slug}?lang=en`);
    await expect(page.locator('link[hreflang="ar"]')).toHaveAttribute("href", `${baseURL}/team/${slug}`);
    const socialCard = await request.get(`${baseURL}/api/v1/og/team/${slug}.png`);
    expect(socialCard.status()).toBe(200);
    expect(socialCard.headers()["content-type"]).toContain("image/png");
    expect((await socialCard.body()).subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
    expect((await request.get(`${baseURL}/og/team/${slug}.png`)).status()).toBe(200);

    await page.goto(`/admin/team/${created.id}?lang=en`);
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page).toHaveURL(/\/admin\/team\?lang=en/);
    expect((await request.get(`${baseURL}/api/v1/team/${slug}`)).status()).toBe(404);
  });

  test("uploads a local team image, persists its URL, and renders the stored asset", async ({ page, request, baseURL }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);

    const slug = `codex-local-image-${Date.now()}`;
    await page.goto("/admin/team/new?lang=en");
    await page.getByLabel("Slug").fill(slug);
    await page.getByLabel("Arabic name").fill("عضو بصورة محلية");
    await page.getByLabel("English name").fill("Local image team member");
    await page.getByLabel("Arabic role").fill("دور الاختبار");
    await page.getByLabel("English role").fill("Verification role");
    await page.getByLabel("Arabic summary").fill("نبذة اختبار الصورة المحلية");
    await page.getByLabel("English summary").fill("Local image upload verification.");
    await page.getByLabel("Arabic biography").fill("سيرة اختبار الصورة المحلية.");
    await page.getByLabel("English biography").fill("Biography for local image verification.");
    await page.locator('input[accept="image/jpeg,image/png,image/webp"]').setInputFiles({ name: "local-team.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64") });
    await expect(page.getByRole("alert")).toContainText(/uploaded and linked/i);
    await expect(page.locator("#admin-image-url")).toHaveValue(/\/uploads\/media\//);

    const createResponse = page.waitForResponse((response) => response.url().endsWith("/api/v1/admin/team") && response.request().method() === "POST");
    await page.getByRole("button", { name: "Save record" }).click();
    const created = await (await createResponse).json() as { id: string };
    await expect(page).toHaveURL(/\/admin\/team\?lang=en/);
    await page.goto(`/admin/team/${created.id}?lang=en`);
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/team\?lang=en/);
    await page.goto(`/team/${slug}?lang=en`);
    await expect(page.getByRole("heading", { name: "Local image team member" })).toBeVisible();
    await expect(page.locator('img[src^="/uploads/media/"]').first()).toBeVisible();
    expect((await request.get(`${baseURL}/api/v1/team/${slug}`)).status()).toBe(200);
  });

  test("keeps an existing public context isolated through configuration draft, publish, and rollback", async ({ browser, baseURL }) => {
    const publicContext = await browser.newContext({ baseURL });
    const adminContext = await browser.newContext({ baseURL });
    const publicPage = await publicContext.newPage();
    const adminPage = await adminContext.newPage();
    let original: any;
    let restored = false;
    try {
      await publicPage.goto("/?lang=en");
      await expect(publicPage.locator("h1").first()).toBeVisible();
      original = await publicPage.evaluate(async () => await (await fetch("/api/v1/site-config", { cache: "no-store" })).json());
      const originalPrimary = original.theme.primary as string;
      const originalEnglishFont = original.typography.english as string;
      const originalMotionPreset = original.motion.preset as string;
      const originalCommunityHref = original.navigation.community.href as string;
      const originalWidgetLabel = original.communication.widgetLabel.en as string;
      const originalNavigationItems = original.navigation.items?.length ? original.navigation.items : [{ id: "about", label: { ar: "عن فرصك", en: "About" }, href: "/about", visible: true, order: 2 }];
      const originalFirstNavLabel = originalNavigationItems[0].label.en as string;
      await expect(publicPage.getByRole("link", { name: originalFirstNavLabel, exact: true }).first()).toBeVisible();
      await expect(publicPage.getByRole("button", { name: originalWidgetLabel }).first()).toBeVisible();

      await adminPage.goto("/admin/login?lang=en");
      await adminPage.getByLabel("Administrator email").fill(adminEmail!);
      await adminPage.getByLabel("Password").fill(adminPassword!);
      await adminPage.getByRole("button", { name: "Sign in" }).click();
      await expect(adminPage).toHaveURL(/\/admin(?:\?lang=en)?$/);

      const draft = JSON.parse(JSON.stringify(original));
      draft.theme.primary = originalPrimary.toLowerCase() === "#32cbb8" ? "#2a9d8f" : "#32cbb8";
      draft.typography.english = originalEnglishFont === "Manrope" ? "Cairo" : "Manrope";
      draft.motion.preset = originalMotionPreset === "balanced" ? "minimal" : "balanced";
      draft.navigation.community.href = originalCommunityHref === "/contact" ? "/support" : "/contact";
      draft.navigation.items = originalNavigationItems.map((item: any, index: number) => index === 0 ? { ...item, label: { ...item.label, en: item.label.en === "Home" ? "Start" : "Home" } } : item);
      draft.communication.widgetEnabled = false;
      const csrf = await adminPage.evaluate(async () => (await (await fetch("/api/v1/auth/csrf", { credentials: "include" })).json() as { token: string }).token);
      const saveDraft = await adminPage.evaluate(async ({ value, token }) => {
        const response = await fetch("/api/v1/admin/site-config/draft", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token }, body: JSON.stringify(value) });
        return { status: response.status, body: await response.json() };
      }, { value: draft, token: csrf });
      expect(saveDraft.status).toBe(200);

      await publicPage.bringToFront();
      await expect.poll(() => publicPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--brand-turquoise").trim())).toBe(originalPrimary);
      await expect.poll(() => publicPage.evaluate(() => document.documentElement.dataset.motionPreset)).toBe(originalMotionPreset);
      await expect(publicPage.getByRole("link", { name: originalFirstNavLabel, exact: true }).first()).toBeVisible();

      const publish = await adminPage.evaluate(async ({ value, token }) => {
        const response = await fetch("/api/v1/admin/site-config/publish", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token }, body: JSON.stringify(value) });
        return { status: response.status, body: await response.json() };
      }, { value: saveDraft.body, token: csrf });
      expect(publish.status).toBe(200);

      await publicPage.evaluate(() => window.dispatchEvent(new Event("focus")));
      await expect.poll(() => publicPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--brand-turquoise").trim())).toBe(draft.theme.primary);
      await expect.poll(() => publicPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--font-english"))).toContain(draft.typography.english);
      await expect.poll(() => publicPage.evaluate(() => document.documentElement.dataset.motionPreset)).toBe(draft.motion.preset);
      await expect(publicPage.getByRole("link", { name: draft.navigation.items[0].label.en, exact: true }).first()).toBeVisible();
      await expect(publicPage.getByRole("link", { name: "START FREE", exact: true }).first()).toHaveAttribute("href", /\/support/);
      await expect(publicPage.getByRole("button", { name: originalWidgetLabel })).toHaveCount(0);

      const current = await publicPage.evaluate(async () => await (await fetch("/api/v1/site-config", { cache: "no-store" })).json());
      const rollback = await adminPage.evaluate(async ({ value, revision, token }) => {
        const response = await fetch(`/api/v1/admin/site-config/rollback/${revision}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token }, body: JSON.stringify(value) });
        return { status: response.status, body: await response.json() };
      }, { value: current, revision: original.revision, token: csrf });
      expect(rollback.status).toBe(200);
      restored = true;

      await publicPage.evaluate(() => window.dispatchEvent(new Event("focus")));
      await expect.poll(() => publicPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--brand-turquoise").trim())).toBe(originalPrimary);
      await expect.poll(() => publicPage.evaluate(() => document.documentElement.dataset.motionPreset)).toBe(originalMotionPreset);
    } finally {
      if (original && !restored) {
        try {
          const token = await adminPage.evaluate(async () => (await (await fetch("/api/v1/auth/csrf", { credentials: "include" })).json() as { token: string }).token);
          const current = await publicPage.evaluate(async () => await (await fetch("/api/v1/site-config", { cache: "no-store" })).json());
          await adminPage.evaluate(async ({ value, revision, token }) => { await fetch(`/api/v1/admin/site-config/rollback/${revision}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token }, body: JSON.stringify(value) }); }, { value: current, revision: original.revision, token });
        } catch {
          // The assertion failure remains the primary test result; cleanup is best effort.
        }
      }
      await adminContext.close();
      await publicContext.close();
    }
  });

  test("rejects an invalid media signature before contacting external storage", async ({ page }) => {
    await page.goto("/admin/login?lang=en");
    await page.getByLabel("Administrator email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin(?:\?lang=en)?$/);
    await page.goto("/admin/media?lang=en");
    await page.locator('input[type="file"]').setInputFiles({ name: "invalid.png", mimeType: "image/png", buffer: Buffer.from("not-a-png") });
    await page.getByLabel("Arabic alt text").fill("ملف اختبار");
    await page.getByLabel("English alt text").fill("Test asset");
    await page.getByRole("button", { name: "Upload asset" }).click();
    await expect(page.getByRole("status")).toContainText(/signature/i);
  });
});
