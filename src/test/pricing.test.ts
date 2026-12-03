import { describe, expect, it } from "vitest";

import { likePattern } from "@/lib/catalog";
import { isBookableDate, priceOrder } from "@/lib/pricing";

const catalog = [
  { id: "a", in_stock: true, name: "Scientific calculator", price: 1500, slug: "calculator" },
  { id: "b", in_stock: false, name: "Earrings", price: 400, slug: "earrings" },
];

describe("priceOrder", () => {
  it("totals an order from catalog prices and quantities", () => {
    const priced = priceOrder(catalog, [{ productId: "a", quantity: 3 }]);

    expect(priced).toMatchObject({ ok: true, total: 4500 });
  });

  it("refuses a sold-out product", () => {
    const priced = priceOrder(catalog, [{ productId: "b", quantity: 1 }]);

    expect(priced).toEqual({ message: "Earrings is sold out.", ok: false });
  });

  it("refuses a product that is no longer in the catalog", () => {
    const priced = priceOrder(catalog, [{ productId: "gone", quantity: 1 }]);

    expect(priced.ok).toBe(false);
  });

  it("refuses an empty cart", () => {
    expect(priceOrder(catalog, []).ok).toBe(false);
  });
});

describe("isBookableDate", () => {
  it("allows today and later, and refuses a past day", () => {
    expect(isBookableDate("2026-12-03", "2026-12-03")).toBe(true);
    expect(isBookableDate("2026-12-10", "2026-12-03")).toBe(true);
    expect(isBookableDate("2026-12-02", "2026-12-03")).toBe(false);
  });
});

describe("likePattern", () => {
  it("matches wildcard characters in a search literally", () => {
    expect(likePattern("50%_off")).toBe(String.raw`%50\%\_off%`);
  });
});
