import { createServerFn } from "@tanstack/react-start";

import { bookingSchema, contactSchema, orderSchema, registrationSchema } from "./requests";
import { saveBooking, saveContactMessage, saveOrder, saveRegistration } from "./requests.server";

export const submitContact = createServerFn({ method: "POST" })
  .validator(contactSchema)
  .handler(({ data }) => saveContactMessage(data));

export const submitRegistration = createServerFn({ method: "POST" })
  .validator(registrationSchema)
  .handler(({ data }) => saveRegistration(data));

export const placeOrder = createServerFn({ method: "POST" })
  .validator(orderSchema)
  .handler(({ data }) => saveOrder(data));

export const requestBooking = createServerFn({ method: "POST" })
  .validator(bookingSchema)
  .handler(({ data }) => saveBooking(data));
