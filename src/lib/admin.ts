import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

import type { BookingRequest, Order } from "./account";

export type ContactMessage = Database["public"]["Tables"]["contact_messages"]["Row"];
export type Registration = Database["public"]["Tables"]["business_registrations"]["Row"];

export const LISTING_KINDS = ["businesses", "products", "services"] as const;
export type ListingKind = (typeof LISTING_KINDS)[number];

export const REQUEST_STATUSES = ["new", "confirmed", "done", "cancelled"] as const;

export interface ListingDraft {
  readonly id: string | null;
  readonly name: string;
  readonly slug: string;
  readonly category: string;
  readonly summary: string;
  readonly details: string;
  readonly location: string;
  readonly price: string;
  readonly compareAtPrice: string;
  readonly phone: string;
  readonly email: string;
  readonly website: string;
  readonly openingHours: string;
  readonly imageUrl: string;
  readonly offering: string;
  readonly durationMinutes: string;
  readonly flag: boolean;
}

export const EMPTY_DRAFT: ListingDraft = {
  category: "",
  compareAtPrice: "",
  details: "",
  durationMinutes: "",
  email: "",
  flag: false,
  id: null,
  imageUrl: "",
  location: "",
  name: "",
  offering: "",
  openingHours: "",
  phone: "",
  price: "",
  slug: "",
  summary: "",
  website: "",
};

export interface Requests {
  readonly messages: ReadonlyArray<ContactMessage>;
  readonly registrations: ReadonlyArray<Registration>;
  readonly orders: ReadonlyArray<Order>;
  readonly bookings: ReadonlyArray<BookingRequest>;
}

function textOrNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function numberOrNull(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

function numberText(value: number | null): string {
  return value === null ? "" : String(value);
}

// Turns a name into the short lowercase form used in a listing's web address.
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");
}

// Everything visitors sent in: messages, registration requests, orders and booking requests.
export async function fetchRequests(): Promise<Requests> {
  const [messages, registrations, orders, bookings] = await Promise.all([
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
    supabase.from("business_registrations").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("booking_requests").select("*").order("created_at", { ascending: false }),
  ]);
  const failure = messages.error ?? registrations.error ?? orders.error ?? bookings.error;
  if (failure !== null) {
    throw new Error(failure.message);
  }
  return {
    bookings: bookings.data ?? [],
    messages: messages.data ?? [],
    orders: orders.data ?? [],
    registrations: registrations.data ?? [],
  };
}

// Updates where an order or a booking request stands.
export async function setRequestStatus(
  table: "orders" | "booking_requests",
  id: string,
  status: string,
): Promise<void> {
  const { error } = await supabase.from(table).update({ status }).eq("id", id);
  if (error !== null) {
    throw new Error(error.message);
  }
}

function businessDraft(row: Database["public"]["Tables"]["businesses"]["Row"]): ListingDraft {
  return {
    ...EMPTY_DRAFT,
    category: row.category,
    details: row.about,
    email: row.email ?? "",
    flag: row.featured,
    id: row.id,
    imageUrl: row.photo_url ?? "",
    location: row.location,
    name: row.name,
    offering: row.kind,
    openingHours: row.opening_hours ?? "",
    phone: row.phone ?? "",
    price: numberText(row.price_from),
    slug: row.slug,
    summary: row.summary,
    website: row.website ?? "",
  };
}

function productDraft(row: Database["public"]["Tables"]["products"]["Row"]): ListingDraft {
  return {
    ...EMPTY_DRAFT,
    category: row.category,
    compareAtPrice: numberText(row.compare_at_price),
    details: row.description,
    flag: row.in_stock,
    id: row.id,
    imageUrl: row.image_url ?? "",
    name: row.name,
    price: String(row.price),
    slug: row.slug,
  };
}

function serviceDraft(row: Database["public"]["Tables"]["services"]["Row"]): ListingDraft {
  return {
    ...EMPTY_DRAFT,
    category: row.category,
    details: row.description,
    durationMinutes: numberText(row.duration_minutes),
    flag: row.price_is_from,
    id: row.id,
    imageUrl: row.image_url ?? "",
    location: row.location,
    name: row.name,
    price: String(row.price),
    slug: row.slug,
    summary: row.tag_line,
  };
}

// Loads one kind of listing as editable drafts, newest first.
export async function fetchListings(kind: ListingKind): Promise<Array<ListingDraft>> {
  switch (kind) {
    case "businesses": {
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data.map((row) => businessDraft(row));
    }
    case "products": {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data.map((row) => productDraft(row));
    }
    case "services": {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data.map((row) => serviceDraft(row));
    }
    default: {
      return [];
    }
  }
}

// Checks a draft before saving; returns the problem to show, or null when it can be saved.
export function draftProblem(kind: ListingKind, draft: ListingDraft): string | null {
  if (draft.name.trim() === "") {
    return "Give the listing a name.";
  }
  if (slugify(draft.slug === "" ? draft.name : draft.slug) === "") {
    return "The name needs at least one letter or number.";
  }
  const amounts = [draft.price, draft.compareAtPrice, draft.durationMinutes];
  if (amounts.some((value) => value.trim() !== "" && !(Number(value) >= 0))) {
    return "Prices and durations must be numbers, zero or more.";
  }
  if (kind !== "businesses" && draft.price.trim() === "") {
    return "Enter a price.";
  }
  return null;
}

function writeListing(kind: ListingKind, draft: ListingDraft) {
  const slug = slugify(draft.slug === "" ? draft.name : draft.slug);
  const name = draft.name.trim();
  switch (kind) {
    case "businesses": {
      const row = {
        about: draft.details,
        category: draft.category,
        email: textOrNull(draft.email),
        featured: draft.flag,
        kind: draft.offering,
        location: draft.location,
        name,
        opening_hours: textOrNull(draft.openingHours),
        phone: textOrNull(draft.phone),
        photo_url: textOrNull(draft.imageUrl),
        price_from: numberOrNull(draft.price),
        slug,
        summary: draft.summary,
        website: textOrNull(draft.website),
      };
      return draft.id === null
        ? supabase.from("businesses").insert(row)
        : supabase.from("businesses").update(row).eq("id", draft.id);
    }
    case "products": {
      const row = {
        category: draft.category,
        compare_at_price: numberOrNull(draft.compareAtPrice),
        description: draft.details,
        image_url: textOrNull(draft.imageUrl),
        in_stock: draft.flag,
        name,
        price: Number(draft.price),
        slug,
      };
      return draft.id === null
        ? supabase.from("products").insert(row)
        : supabase.from("products").update(row).eq("id", draft.id);
    }
    case "services": {
      const row = {
        category: draft.category,
        description: draft.details,
        duration_minutes: numberOrNull(draft.durationMinutes),
        image_url: textOrNull(draft.imageUrl),
        location: draft.location,
        name,
        price: Number(draft.price),
        price_is_from: draft.flag,
        slug,
        tag_line: draft.summary,
      };
      return draft.id === null
        ? supabase.from("services").insert(row)
        : supabase.from("services").update(row).eq("id", draft.id);
    }
    default: {
      throw new Error("Unknown listing kind.");
    }
  }
}

// Adds a new listing or saves changes to an existing one.
export async function saveListing(kind: ListingKind, draft: ListingDraft): Promise<void> {
  const saved = await writeListing(kind, draft);
  if (saved.error !== null) {
    throw new Error(
      saved.error.code === "23505"
        ? "Another listing already uses this name in its web address. Change the name."
        : saved.error.message,
    );
  }
}

// Removes a listing for good.
export async function deleteListing(kind: ListingKind, id: string): Promise<void> {
  const { error } = await supabase.from(kind).delete().eq("id", id);
  if (error !== null) {
    throw new Error(error.message);
  }
}

// Uploads a listing photo and returns the address to show it from.
export async function uploadListingImage(file: File): Promise<string> {
  const extension = /\.([a-z0-9]+)$/iu.exec(file.name)?.[1]?.toLowerCase() ?? "jpg";
  const name = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("listing-images").upload(name, file, {
    cacheControl: "31536000",
    contentType: file.type,
  });
  if (error !== null) {
    throw new Error(error.message);
  }
  return `/api/listing-image/${name}`;
}
