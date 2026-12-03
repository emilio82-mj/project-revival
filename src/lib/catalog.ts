import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";

export type Business = Database["public"]["Tables"]["businesses"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Service = Database["public"]["Tables"]["services"]["Row"];

export const LISTING_TYPES = ["all", "businesses", "products", "services"] as const;
export const SORT_KEYS = ["newest", "priceAsc", "priceHigh", "name"] as const;

// Search params come from the address bar, so a bad value falls back instead of failing the page.
const text = z
  .unknown()
  .transform((value) => {
    const parsed = z.string().max(100).safeParse(value);
    return parsed.success ? parsed.data : "";
  })
  .default("");

const amount = z
  .unknown()
  .transform((value) => {
    const parsed = z
      .number()
      .nonnegative()
      .safeParse(value === "" ? null : Number(value));
    return parsed.success ? parsed.data : undefined;
  })
  .optional();

const sort = z
  .unknown()
  .transform((value) => {
    const parsed = z.enum(SORT_KEYS).safeParse(value);
    return parsed.success ? parsed.data : "newest";
  })
  .default("newest");

const listingType = z
  .unknown()
  .transform((value) => {
    const parsed = z.enum(LISTING_TYPES).safeParse(value);
    return parsed.success ? parsed.data : "all";
  })
  .default("all");

export const exploreSearchSchema = z.object({
  category: text,
  location: text,
  max: amount,
  min: amount,
  q: text,
  sort,
  type: listingType,
});

export type ExploreSearch = z.infer<typeof exploreSearchSchema>;

export interface ExploreResults {
  readonly businesses: ReadonlyArray<Business>;
  readonly products: ReadonlyArray<Product>;
  readonly services: ReadonlyArray<Service>;
}

export interface HomeListings {
  readonly featured: ReadonlyArray<Business>;
  readonly recent: ReadonlyArray<Business>;
  readonly products: ReadonlyArray<Product>;
  readonly services: ReadonlyArray<Service>;
}

// Escapes the wildcard characters of a LIKE pattern so a search matches them literally.
export function likePattern(term: string): string {
  return `%${term.replaceAll(/[\\%_]/gu, String.raw`\$&`)}%`;
}

// Whether any filter besides the listing type is set.
export function hasFilters(search: ExploreSearch): boolean {
  return (
    search.q !== "" ||
    search.category !== "" ||
    search.location !== "" ||
    search.min !== undefined ||
    search.max !== undefined
  );
}

// Formats a service duration for display, such as "45 min" or "1 h 30 min".
export function durationLabel(minutes: number | null): string {
  if (minutes === null || minutes <= 0) {
    return "";
  }
  const hours = Math.trunc(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
