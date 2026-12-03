import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import { fieldErrors } from "@/lib/form-errors";
import { OFFERINGS, registrationSchema, SAVE_FAILED } from "@/lib/requests";
import { submitRegistration } from "@/lib/requests.functions";
import { ALL_CATEGORIES } from "@/lib/site";

import { Field, ThankYou } from "./Field";

const NO_ERRORS: ReadonlyMap<string, string> = new Map();
const OTHER = "Other";

// The "Register your business" form.
export function RegistrationForm(): ReactElement {
  const send = useServerFn(submitRegistration);
  const mutation = useMutation({ mutationFn: send });
  const [values, setValues] = useState({
    about: "",
    businessName: "",
    category: "",
    contactName: "",
    email: "",
    offering: "",
    otherCategory: "",
    phone: "",
  });
  const [errors, setErrors] = useState(NO_ERRORS);

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = registrationSchema.safeParse({
      ...values,
      category: values.category === OTHER ? values.otherCategory : values.category,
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
      <ThankYou message="Thank you. We have received your request and will contact you to complete your listing." />
    );
  }
  const failure = mutation.isError ? SAVE_FAILED : mutation.data?.message;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Field
        label="Business name"
        htmlFor="reg-business"
        required
        error={errors.get("businessName")}
      >
        <input
          id="reg-business"
          autoComplete="organization"
          value={values.businessName}
          onChange={(event) => {
            setValues({ ...values, businessName: event.target.value });
          }}
        />
      </Field>
      <Field label="Your name" htmlFor="reg-name" required error={errors.get("contactName")}>
        <input
          id="reg-name"
          autoComplete="name"
          value={values.contactName}
          onChange={(event) => {
            setValues({ ...values, contactName: event.target.value });
          }}
        />
      </Field>
      <Field label="Email" htmlFor="reg-email" required error={errors.get("email")}>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => {
            setValues({ ...values, email: event.target.value });
          }}
        />
      </Field>
      <Field label="Phone" htmlFor="reg-phone" error={errors.get("phone")}>
        <input
          id="reg-phone"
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
        label="What do you offer"
        htmlFor="reg-offering"
        required
        error={errors.get("offering")}
      >
        <select
          id="reg-offering"
          value={values.offering}
          onChange={(event) => {
            setValues({ ...values, offering: event.target.value });
          }}
        >
          <option value="">Choose…</option>
          {OFFERINGS.map((offering) => (
            <option key={offering} value={offering}>
              {offering}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Category" htmlFor="reg-category" error={errors.get("category")}>
        <select
          id="reg-category"
          value={values.category}
          onChange={(event) => {
            setValues({ ...values, category: event.target.value });
          }}
        >
          <option value="">Choose…</option>
          {ALL_CATEGORIES.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
          <option value={OTHER}>{OTHER}</option>
        </select>
      </Field>
      {values.category === OTHER ? (
        <Field label="Your category" htmlFor="reg-other" error={errors.get("category")}>
          <input
            id="reg-other"
            value={values.otherCategory}
            onChange={(event) => {
              setValues({ ...values, otherCategory: event.target.value });
            }}
          />
        </Field>
      ) : null}
      <Field label="Tell us about your business" htmlFor="reg-about" error={errors.get("about")}>
        <textarea
          id="reg-about"
          rows={5}
          value={values.about}
          onChange={(event) => {
            setValues({ ...values, about: event.target.value });
          }}
        />
      </Field>
      {failure === undefined ? null : (
        <p role="alert" className="text-sm text-destructive">
          {failure}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
        {mutation.isPending ? "Sending…" : "Send registration request"}
      </button>
    </form>
  );
}
