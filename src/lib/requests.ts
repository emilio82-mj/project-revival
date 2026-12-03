import { z } from "zod";

const name = z.string().trim().min(1, "Please fill in this field.").max(120);
const email = z.email("Enter a valid email address.").max(200);
const optionalPhone = z.string().trim().max(30);
const requiredPhone = z.string().trim().min(7, "Enter a phone number.").max(30);
const longText = z.string().trim().max(2000);

export const OFFERINGS = ["Products", "Services", "Both"] as const;

export const contactSchema = z.object({
  email,
  message: longText.min(1, "Please write a message."),
  name,
  phone: optionalPhone,
});

export const registrationSchema = z.object({
  about: longText,
  businessName: name,
  category: z.string().trim().max(120),
  contactName: name,
  email,
  offering: z.enum(OFFERINGS, "Choose what you offer."),
  phone: optionalPhone,
});

export const orderSchema = z.object({
  customerName: name,
  email,
  lines: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1)
    .max(50),
  note: longText,
  phone: requiredPhone,
});

export const bookingSchema = z.object({
  customerName: name,
  email,
  note: longText,
  participants: z.number().int().min(1).max(50),
  phone: requiredPhone,
  preferredDate: z.iso.date("Choose a date."),
  preferredTime: z.string().trim().min(1, "Choose a time.").max(40),
  serviceId: z.uuid(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;

export type RequestOutcome =
  | { readonly ok: true; readonly reference: string }
  | { readonly ok: false; readonly message: string };

export const SAVE_FAILED = "We could not save that just now. Please try again in a moment.";
