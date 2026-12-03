import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import { lovable } from "@/integrations/lovable-client";
import type { Service } from "@/lib/catalog";
import { fieldErrors } from "@/lib/form-errors";
import { bookingSchema, SAVE_FAILED } from "@/lib/requests";
import { requestBooking } from "@/lib/requests.functions";

import { Field } from "./Field";

const NO_ERRORS: ReadonlyMap<string, string> = new Map();

// The booking request form on a service page: a preferred day and time, sent to the provider.
export function BookingForm({ service }: { readonly service: Service }): ReactElement {
  const session = lovable.auth.useSession();
  const send = useServerFn(requestBooking);
  const mutation = useMutation({ mutationFn: send });
  const [values, setValues] = useState({
    customerName: session.data?.user.name ?? "",
    email: session.data?.user.email ?? "",
    note: "",
    participants: "1",
    phone: "",
    preferredDate: "",
    preferredTime: "",
  });
  const [errors, setErrors] = useState(NO_ERRORS);
  const today = new Date().toISOString().slice(0, 10);

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = bookingSchema.safeParse({
      ...values,
      participants: Number(values.participants),
      serviceId: service.id,
    });
    if (parsed.success) {
      setErrors(NO_ERRORS);
      mutation.mutate({ data: parsed.data });
    } else {
      setErrors(fieldErrors(parsed.error));
    }
  };

  if (mutation.data?.ok === true) {
    return (
      <div role="status" className="rounded-3xl bg-secondary p-8 text-center">
        <p className="font-display text-lg font-bold">Request sent</p>
        <p className="mt-2 text-muted-foreground">
          {service.name} on {values.preferredDate} at {values.preferredTime}. You will hear back
          once the request is approved.
        </p>
      </div>
    );
  }
  const failure = mutation.isError ? SAVE_FAILED : mutation.data?.message;

  return (
    <form onSubmit={submit} noValidate className="card grid gap-4 p-6">
      <p className="font-display text-xl font-bold">Request a booking</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Day" htmlFor="book-date" required error={errors.get("preferredDate")}>
          <input
            id="book-date"
            type="date"
            min={today}
            value={values.preferredDate}
            onChange={(event) => {
              setValues({ ...values, preferredDate: event.target.value });
            }}
          />
        </Field>
        <Field label="Time" htmlFor="book-time" required error={errors.get("preferredTime")}>
          <input
            id="book-time"
            type="time"
            value={values.preferredTime}
            onChange={(event) => {
              setValues({ ...values, preferredTime: event.target.value });
            }}
          />
        </Field>
      </div>
      <Field label="People" htmlFor="book-people" required error={errors.get("participants")}>
        <input
          id="book-people"
          type="number"
          min={1}
          max={50}
          value={values.participants}
          onChange={(event) => {
            setValues({ ...values, participants: event.target.value });
          }}
        />
      </Field>
      <Field label="Your name" htmlFor="book-name" required error={errors.get("customerName")}>
        <input
          id="book-name"
          autoComplete="name"
          value={values.customerName}
          onChange={(event) => {
            setValues({ ...values, customerName: event.target.value });
          }}
        />
      </Field>
      <Field label="Email" htmlFor="book-email" required error={errors.get("email")}>
        <input
          id="book-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => {
            setValues({ ...values, email: event.target.value });
          }}
        />
      </Field>
      <Field label="Phone" htmlFor="book-phone" required error={errors.get("phone")}>
        <input
          id="book-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+254"
          value={values.phone}
          onChange={(event) => {
            setValues({ ...values, phone: event.target.value });
          }}
        />
      </Field>
      <Field
        label="Anything the provider should know"
        htmlFor="book-note"
        error={errors.get("note")}
      >
        <textarea
          id="book-note"
          rows={3}
          value={values.note}
          onChange={(event) => {
            setValues({ ...values, note: event.target.value });
          }}
        />
      </Field>
      {failure === undefined ? null : (
        <p role="alert" className="text-sm text-destructive">
          {failure}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
        {mutation.isPending ? "Sending…" : "Request to book"}
      </button>
      <p className="text-sm text-muted-foreground">
        Payment is arranged directly with the provider once your booking is confirmed.
      </p>
    </form>
  );
}
