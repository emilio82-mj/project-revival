import type { ReactElement, ReactNode } from "react";

interface FieldProps {
  readonly label: string;
  readonly htmlFor: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly children: ReactNode;
}

// A labelled form control with its validation message.
export function Field({
  label,
  htmlFor,
  required = false,
  error,
  children,
}: FieldProps): ReactElement {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block font-semibold">
        {label}
        {required ? " *" : ""}
      </label>
      {children}
      {error === undefined ? null : (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// The confirmation a form shows in place of itself once it was sent.
export function ThankYou({ message }: { readonly message: string }): ReactElement {
  return (
    <div role="status" className="rounded-3xl bg-secondary p-8 text-center">
      <p className="font-display text-xl font-bold">Thank you</p>
      <p className="mt-2">{message}</p>
    </div>
  );
}
