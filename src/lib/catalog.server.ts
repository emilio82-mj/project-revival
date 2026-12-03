import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

import { likePattern } from "./catalog";
import type {
  Business,
  ExploreResults,
  ExploreSearch,
  HomeListings,
  Product,
  Service,
} from "./catalog";

const RESULT_LIMIT = 24;

function publicClient(): SupabaseClient<Database> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (url === undefined || key === undefined) {
    throw new Error("The backend is not configured.");
  }
  return createClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      // Publishable keys are opaque, not JWTs: send only apikey, never as a bearer token.
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function searchBusinesses(
  client: SupabaseClient<Database>,
  search: ExploreSearch,
): Promise<Array<Business>> {
  let query = client.from("businesses").select("*").limit(RESULT_LIMIT);
  if (search.q !== "") {
    query = query.ilike("name", likePattern(search.q));
  }
  if (search.category !== "") {
    query = query.eq("category", search.category);
  }
  if (search.location !== "") {
    query = query.ilike("location", likePattern(search.location));
  }
  if (search.min !== undefined) {
    query = query.gte("price_from", search.min);
  }
  if (search.max !== undefined) {
    query = query.lte("price_from", search.max);
  }
  switch (search.sort) {
    case "name": {
      query = query.order("name", { ascending: true });
      break;
    }
    case "priceAsc": {
      query = query.order("price_from", { ascending: true });
      break;
    }
    case "priceHigh": {
      query = query.order("price_from", { ascending: false });
      break;
    }
    case "newest": {
      query = query.order("created_at", { ascending: false });
      break;
    }
    default: {
      break;
    }
  }
  const { data, error } = await query;
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

async function searchProducts(
  client: SupabaseClient<Database>,
  search: ExploreSearch,
): Promise<Array<Product>> {
  if (search.location !== "") {
    return [];
  }
  let query = client.from("products").select("*").limit(RESULT_LIMIT);
  if (search.q !== "") {
    query = query.ilike("name", likePattern(search.q));
  }
  if (search.category !== "") {
    query = query.eq("category", search.category);
  }
  if (search.min !== undefined) {
    query = query.gte("price", search.min);
  }
  if (search.max !== undefined) {
    query = query.lte("price", search.max);
  }
  switch (search.sort) {
    case "name": {
      query = query.order("name", { ascending: true });
      break;
    }
    case "priceAsc": {
      query = query.order("price", { ascending: true });
      break;
    }
    case "priceHigh": {
      query = query.order("price", { ascending: false });
      break;
    }
    case "newest": {
      query = query.order("created_at", { ascending: false });
      break;
    }
    default: {
      break;
    }
  }
  const { data, error } = await query;
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

async function searchServices(
  client: SupabaseClient<Database>,
  search: ExploreSearch,
): Promise<Array<Service>> {
  let query = client.from("services").select("*").limit(RESULT_LIMIT);
  if (search.q !== "") {
    query = query.ilike("name", likePattern(search.q));
  }
  if (search.category !== "") {
    query = query.eq("category", search.category);
  }
  if (search.location !== "") {
    query = query.ilike("location", likePattern(search.location));
  }
  if (search.min !== undefined) {
    query = query.gte("price", search.min);
  }
  if (search.max !== undefined) {
    query = query.lte("price", search.max);
  }
  switch (search.sort) {
    case "name": {
      query = query.order("name", { ascending: true });
      break;
    }
    case "priceAsc": {
      query = query.order("price", { ascending: true });
      break;
    }
    case "priceHigh": {
      query = query.order("price", { ascending: false });
      break;
    }
    case "newest": {
      query = query.order("created_at", { ascending: false });
      break;
    }
    default: {
      break;
    }
  }
  const { data, error } = await query;
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

// Runs the Explore search across the listing types the visitor asked for.
export async function searchListings(search: ExploreSearch): Promise<ExploreResults> {
  const client = publicClient();
  const wants = (type: ExploreSearch["type"]): boolean =>
    search.type === "all" || search.type === type;
  const [businesses, products, services] = await Promise.all([
    wants("businesses") ? searchBusinesses(client, search) : [],
    wants("products") ? searchProducts(client, search) : [],
    wants("services") ? searchServices(client, search) : [],
  ]);
  return { businesses, products, services };
}

// Loads the listings the home page features.
export async function fetchHomeListings(): Promise<HomeListings> {
  const client = publicClient();
  const [featured, recent, products, services] = await Promise.all([
    client
      .from("businesses")
      .select("*")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(3),
    client.from("businesses").select("*").order("created_at", { ascending: false }).limit(3),
    client.from("products").select("*").order("created_at", { ascending: false }).limit(4),
    client.from("services").select("*").order("created_at", { ascending: false }).limit(3),
  ]);
  const failure = featured.error ?? recent.error ?? products.error ?? services.error;
  if (failure !== null) {
    throw new Error(failure.message);
  }
  return {
    featured: featured.data ?? [],
    products: products.data ?? [],
    recent: recent.data ?? [],
    services: services.data ?? [],
  };
}

// Finds one business by the name in its web address.
export async function fetchBusiness(slug: string): Promise<Business | null> {
  const { data, error } = await publicClient()
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

// Finds one product by the name in its web address.
export async function fetchProduct(slug: string): Promise<Product | null> {
  const { data, error } = await publicClient()
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

// Finds one service by the name in its web address.
export async function fetchService(slug: string): Promise<Service | null> {
  const { data, error } = await publicClient()
    .from("services")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

// Downloads one listing photo, or null when it does not exist.
// Visitors cannot read storage directly, so the server reads the single named file for them.
export async function downloadListingImage(name: string): Promise<Blob | null> {
  const { data, error } = await supabaseAdmin.storage.from("listing-images").download(name);
  return error === null ? data : null;
}
