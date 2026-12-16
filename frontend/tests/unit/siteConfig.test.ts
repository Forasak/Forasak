import { describe, expect, it } from "vitest";
import { mediaSrc } from "../../src/components";
import { defaultSiteConfiguration, validateSiteConfiguration } from "../../src/config/siteConfig";

describe("site configuration safety", () => {
  it("rejects executable and data URL destinations", () => {
    const config = structuredClone(defaultSiteConfiguration);
    config.navigation.community.href = "javascript:alert(1)";
    config.communication.channels[0].href = "data:text/html,<script>alert(1)</script>";

    const errors = validateSiteConfiguration(config);

    expect(errors).toEqual(expect.arrayContaining([
      "community destination is unsafe",
      "contact destination is unsafe",
    ]));
  });

  it("keeps approved local and external media URLs intact", () => {
    expect(mediaSrc("guide.webp", "bridge.webp")).toBe("/media/guide.webp");
    expect(mediaSrc("/media/custom.webp", "bridge.webp")).toBe("/media/custom.webp");
    expect(mediaSrc("https://cdn.example.test/custom.webp", "bridge.webp")).toBe("https://cdn.example.test/custom.webp");
    expect(mediaSrc(undefined, "bridge.webp")).toBe("/media/bridge.webp");
  });
});
