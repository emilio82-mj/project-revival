import { describe, expect, it } from "vitest";

import { isListingPhotoType, safeWebsiteUrl } from "@/lib/safe-links";

describe("safeWebsiteUrl", () => {
  it("keeps ordinary web addresses", () => {
    expect(safeWebsiteUrl("https://shop.example/menu")).toBe("https://shop.example/menu");
    expect(safeWebsiteUrl("shop.example")).toBe("https://shop.example/");
  });

  it("drops links that are not web addresses", () => {
    expect(safeWebsiteUrl("javascript:alert(1)")).toBeNull();
    expect(safeWebsiteUrl(" JavaScript:alert(1)")).toBeNull();
    expect(safeWebsiteUrl("data:text/html,hi")).toBeNull();
    expect(safeWebsiteUrl("")).toBeNull();
    expect(safeWebsiteUrl(null)).toBeNull();
  });
});

describe("isListingPhotoType", () => {
  it("allows photo formats only", () => {
    expect(isListingPhotoType("image/jpeg")).toBe(true);
    expect(isListingPhotoType("image/webp")).toBe(true);
    expect(isListingPhotoType("image/svg+xml")).toBe(false);
    expect(isListingPhotoType("text/html")).toBe(false);
  });
});
