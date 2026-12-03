import { getRequest } from "@tanstack/react-start/server";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { lovable } from "@/integrations/lovable.server";

import { isBookableDate, priceOrder } from "./pricing";
import { SAVE_FAILED } from "./requests";
import type {
  BookingInput,
  ContactInput,
  OrderInput,
  RegistrationInput,
  RequestOutcome,
} from "./requests";

function emptyToNull(value: string): string | null {
  return value === "" ? null : value;
}

// The signed-in visitor's user id, or null for a guest. Read from the verified session only.
async function sessionUserId(): Promise<string | null> {
  try {
    const session = await lovable.auth.getClientSession({ request: getRequest() });
    return session === null ? null : session.user.id;
  } catch {
    return null;
  }
}

// Saves a message from the Contact form.
export async function saveContactMessage(input: ContactInput): Promise<RequestOutcome> {
  const { data, error } = await supabaseAdmin
    .from("contact_messages")
    .insert({
      email: input.email,
      message: input.message,
      name: input.name,
      phone: emptyToNull(input.phone),
    })
    .select("id")
    .single();
  return error === null ? { ok: true, reference: data.id } : { message: SAVE_FAILED, ok: false };
}

// Saves a request from the Register your business form.
export async function saveRegistration(input: RegistrationInput): Promise<RequestOutcome> {
  const { data, error } = await supabaseAdmin
    .from("business_registrations")
    .insert({
      about: emptyToNull(input.about),
      business_name: input.businessName,
      category: emptyToNull(input.category),
      contact_name: input.contactName,
      email: input.email,
      offering: input.offering,
      phone: emptyToNull(input.phone),
    })
    .select("id")
    .single();
  return error === null ? { ok: true, reference: data.id } : { message: SAVE_FAILED, ok: false };
}

// Saves an order request, priced from the catalog and tied to the signed-in customer if any.
export async function saveOrder(input: OrderInput): Promise<RequestOutcome> {
  const productIds = input.lines.map((line) => line.productId);
  const catalog = await supabaseAdmin
    .from("products")
    .select("id, name, slug, price, in_stock")
    .in("id", productIds);
  if (catalog.error !== null) {
    return { message: SAVE_FAILED, ok: false };
  }
  const priced = priceOrder(catalog.data, input.lines);
  if (!priced.ok) {
    return priced;
  }
  const { data, error } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_name: input.customerName,
      email: input.email,
      items: priced.items.map((item) => ({ ...item })),
      note: emptyToNull(input.note),
      phone: input.phone,
      total: priced.total,
      user_id: await sessionUserId(),
    })
    .select("id")
    .single();
  return error === null ? { ok: true, reference: data.id } : { message: SAVE_FAILED, ok: false };
}

// Saves a booking request for a service, tied to the signed-in customer if any.
export async function saveBooking(input: BookingInput): Promise<RequestOutcome> {
  const today = new Date().toISOString().slice(0, 10);
  if (!isBookableDate(input.preferredDate, today)) {
    return { message: "Choose today or a later date.", ok: false };
  }
  const service = await supabaseAdmin
    .from("services")
    .select("id, name")
    .eq("id", input.serviceId)
    .maybeSingle();
  if (service.error !== null) {
    return { message: SAVE_FAILED, ok: false };
  }
  if (service.data === null) {
    return { message: "This service is no longer offered.", ok: false };
  }
  const { data, error } = await supabaseAdmin
    .from("booking_requests")
    .insert({
      customer_name: input.customerName,
      email: input.email,
      note: emptyToNull(input.note),
      participants: input.participants,
      phone: input.phone,
      preferred_date: input.preferredDate,
      preferred_time: input.preferredTime,
      service_id: service.data.id,
      service_name: service.data.name,
      user_id: await sessionUserId(),
    })
    .select("id")
    .single();
  return error === null ? { ok: true, reference: data.id } : { message: SAVE_FAILED, ok: false };
}
