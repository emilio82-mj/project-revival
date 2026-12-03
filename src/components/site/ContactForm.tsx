import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import { fieldErrors } from "@/lib/form-errors";
import { contactSchema, SAVE_FAILED } from "@/lib/requests";
import { submitContact } from "@/lib/requests.functions";

import { Field, ThankYou } from "./Field";

const NO_ERRORS: ReadonlyMap<string, string> = new Map();

// The "Contact Emnoright" form.
export function ContactForm(): ReactElement {
  const send = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: send });
  const [values, setValues] = useState({ email: "", message: "", name: "", phone: "" });
  const [errors, setErrors] = useState(NO_ERRORS);

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = contactSchema.safeParse(values);
    if (parsed.success) {
      setErrors(NO_ERRORS);
      mutation.mutate({ data: parsed.data });
    } else {
      setErrors(fieldErrors(parsed.error));
    }
  };

  if (mutation.data?.ok === true) {
    return <ThankYou message="Thank you. We have received your message and will reply by email." />;
  }
  const failure = mutation.isError ? SAVE_FAILED : mutation.data?.message;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Field label="Your name" htmlFor="contact-name" required error={errors.get("name")}>
        <input
          id="contact-name"
          autoComplete="name"
          value={values.name}
          onChange={(event) => {
            setValues({ ...values, name: event.target.value });
          }}
        />
      </Field>
      <Field label="Email" htmlFor="contact-email" required error={errors.get("email")}>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => {
            setValues({ ...values, email: event.target.value });
          }}
        />
      </Field>
      <Field label="Phone" htmlFor="contact-phone" error={errors.get("phone")}>
        <input
          id="contact-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+254"
          value={values.phone}
          onChange={(event) => {
            setValues({ ...values, phone: event.target.value });
          }}
        />
      </Field>
      <Field label="Message" htmlFor="contact-message" required error={errors.get("message")}>
        <textarea
          id="contact-message"
          rows={5}
          value={values.message}
          onChange={(event) => {
            setValues({ ...values, message: event.target.value });
          }}
        />
      </Field>
      {failure === undefined ? null : (
        <p role="alert" className="text-sm text-destructive">
          {failure}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
        {mutation.isPending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
