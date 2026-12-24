import { test, expect } from "@playwright/test";
import { defaultSiteConfiguration } from "../../src/config/siteConfig";
import { defaultHome } from "../../src/config/home";

test("admin uploads, reorders, removes, saves and publishes bilingual sections", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { layoutVersion, ...legacy } = defaultHome;
  expect(layoutVersion).toBe(2);
  let live = {
    ...defaultSiteConfiguration,
    home: { ...legacy, sections: legacy.sections.slice(2) },
  };
  let draft = live;
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    let json: unknown = [];
    if (path.endsWith("/admin/site-config")) json = draft;
    else if (path.endsWith("/site-config")) json = live;
    else if (path.endsWith("/csrf")) json = { token: "test" };
    else if (path.endsWith("/admin/media")) json = { url: "/media/guide.webp" };
    else if (path.endsWith("/draft"))
      json = draft = route.request().postDataJSON();
    else if (path.endsWith("/publish")) json = live = draft;
    return route.fulfill({ json });
  });
  await page.goto("/admin/settings?lang=en");
  await page.getByText("Site images and logo").click();
  await page
    .getByLabel("Upload Hero image", { exact: true })
    .setInputFiles({
      name: "cover.webp",
      mimeType: "image/webp",
      buffer: Buffer.from("fixture"),
    });
  await expect(page.getByLabel("Hero image", { exact: true })).toHaveValue(
    "/media/guide.webp",
  );
  await page
    .getByRole("button", { name: "+ Add section", exact: true })
    .click();
  await page.getByText("Edit section", { exact: true }).click();
  const editor = page
    .locator("details")
    .filter({ has: page.getByText("Edit section", { exact: true }) })
    .last();
  await editor.locator("textarea").nth(0).fill("مبادرات جديدة");
  await editor.locator("textarea").nth(1).fill("Local initiatives");
  await page.getByLabel("Local initiatives up").click();
  page.on("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Delete", exact: true })
    .nth(1)
    .click();
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect.poll(() => draft.home.sections.length).toBe(8);
  expect(live.home.sections).toHaveLength(6);
  await page
    .getByRole("button", { name: "Publish configuration", exact: true })
    .click();
  await expect.poll(() => live.home.sections.length).toBe(8);
  expect(live.home.sections.at(-1)?.id).toBe("newsletter");
  await page.goto("/?lang=ar");
  await expect(
    page.getByRole("heading", { name: "مبادرات جديدة" }),
  ).toBeAttached();
  await expect(page.locator("[data-fs-problem]")).toHaveCount(0);
  await expect(page.locator("[data-fs-hero-image]")).toHaveAttribute(
    "src",
    "/media/guide.webp",
  );
  await page.waitForTimeout(600);
  expect(errors).toEqual([]);
});
