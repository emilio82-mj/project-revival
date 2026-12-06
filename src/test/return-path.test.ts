import { describe, expect, it } from "vitest";

import { safeReturnPath } from "@/lib/return-path";

describe("safeReturnPath", () => {
  it("keeps a page on this site", () => {
    expect(safeReturnPath("/admin?tab=orders#top")).toBe("/admin?tab=orders#top");
  });

  it("falls back to the account page when nothing is given", () => {
    expect(safeReturnPath()).toBe("/account");
  });

  it("refuses links that lead to another website", () => {
    const outside = [
      "https://evil.example",
      "//evil.example",
      String.raw`/\evil.example`,
      String.raw`/\/evil.example`,
      String.raw`\\evil.example`,
      "/\t/evil.example",
      "/\n/evil.example",
      "/ /evil.example",
      "javascript:alert(1)",
    ];
    for (const link of outside) {
      expect(safeReturnPath(link)).toBe("/account");
    }
  });
});
