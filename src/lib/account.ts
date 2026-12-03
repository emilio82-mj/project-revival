import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type BookingRequest = Database["public"]["Tables"]["booking_requests"]["Row"];

// Whether the signed-in user holds the admin role. The database enforces it; this shapes the screen.
export async function fetchIsAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin");
  if (error !== null) {
    throw new Error(error.message);
  }
  return data.length > 0;
}

// The signed-in customer's own orders, newest first.
export async function fetchMyOrders(userId: string): Promise<Array<Order>> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}

// The signed-in customer's own booking requests, newest first.
export async function fetchMyBookings(userId: string): Promise<Array<BookingRequest>> {
  const { data, error } = await supabase
    .from("booking_requests")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error !== null) {
    throw new Error(error.message);
  }
  return data;
}
