import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import { lovable } from "@/integrations/lovable-client";
import { cartTotal, clearCart, setCartOpen, setQuantity, useCart } from "@/lib/cart";
import type { CartLine } from "@/lib/cart";
import { fieldErrors } from "@/lib/form-errors";
import { formatKsh } from "@/lib/pricing";
import { orderSchema, SAVE_FAILED } from "@/lib/requests";
import { placeOrder } from "@/lib/requests.functions";

import { Field } from "./Field";

const NO_ERRORS: ReadonlyMap<string, string> = new Map();

function closeCart(): void {
  setCartOpen(false);
}

function CartLineRow({ line }: { readonly line: CartLine }): ReactElement {
  return (
    <div className="mb-6 flex gap-4">
      {line.imageUrl === null ? (
        <div aria-hidden="true" className="bg-soft size-16 shrink-0 rounded-xl" />
      ) : (
        <img
          src={line.imageUrl}
          alt=""
          loading="lazy"
          className="size-16 shrink-0 rounded-xl object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{line.name}</p>
        <div className="mt-2 flex items-center">
          <div className="inline-flex items-center gap-3 rounded-full bg-mist px-3 py-1">
            <button
              type="button"
              aria-label="Decrease quantity"
              className="px-1 text-base"
              onClick={() => {
                setQuantity(line.productId, line.quantity - 1);
              }}
            >
              −
            </button>
            <span className="text-sm tabular-nums">{line.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              className="px-1 text-base"
              onClick={() => {
                setQuantity(line.productId, line.quantity + 1);
              }}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="ml-3 text-xs text-muted-foreground underline"
            onClick={() => {
              setQuantity(line.productId, 0);
            }}
          >
            Remove
          </button>
        </div>
      </div>
      <p className="text-sm font-semibold">{formatKsh(line.price * line.quantity)}</p>
    </div>
  );
}

function CheckoutForm({ lines }: { readonly lines: ReadonlyArray<CartLine> }): ReactElement {
  const session = lovable.auth.useSession();
  const send = useServerFn(placeOrder);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (outcome) => {
      if (outcome.ok) {
        clearCart();
      }
    },
  });
  const [values, setValues] = useState({
    customerName: session.data?.user.name ?? "",
    email: session.data?.user.email ?? "",
    note: "",
    phone: "",
  });
  const [errors, setErrors] = useState(NO_ERRORS);

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = orderSchema.safeParse({
      ...values,
      lines: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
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
      <div role="status" className="rounded-3xl bg-secondary p-6 text-center">
        <p className="font-display text-lg font-bold">Order sent</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you. The seller will contact you to confirm your order and arrange payment and
          delivery.
        </p>
        <button type="button" className="btn btn-primary mt-4" onClick={closeCart}>
          Keep browsing
        </button>
      </div>
    );
  }
  if (lines.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Your cart is empty.</p>;
  }
  const failure = mutation.isError ? SAVE_FAILED : mutation.data?.message;

  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      {lines.map((line) => (
        <CartLineRow key={line.productId} line={line} />
      ))}
      <div className="flex justify-between gap-3 py-3">
        <span className="font-semibold">Total</span>
        <strong>{formatKsh(cartTotal(lines))}</strong>
      </div>
      <Field label="Your name" htmlFor="order-name" required error={errors.get("customerName")}>
        <input
          id="order-name"
          autoComplete="name"
          value={values.customerName}
          onChange={(event) => {
            setValues({ ...values, customerName: event.target.value });
          }}
        />
      </Field>
      <Field label="Email" htmlFor="order-email" required error={errors.get("email")}>
        <input
          id="order-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => {
            setValues({ ...values, email: event.target.value });
          }}
        />
      </Field>
      <Field label="Phone" htmlFor="order-phone" required error={errors.get("phone")}>
        <input
          id="order-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+254"
          value={values.phone}
          onChange={(event) => {
            setValues({ ...values, phone: event.target.value });
          }}
        />
      </Field>
      <Field label="Note to seller" htmlFor="order-note" error={errors.get("note")}>
        <textarea
          id="order-note"
          rows={2}
          value={values.note}
          onChange={(event) => {
            setValues({ ...values, note: event.target.value });
          }}
        />
      </Field>
      <p className="text-xs text-muted-foreground">
        No payment is taken online. The seller confirms your order and arranges payment and delivery
        with you.
      </p>
      {failure === undefined ? null : (
        <p role="alert" className="text-sm text-destructive">
          {failure}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={mutation.isPending}>
        {mutation.isPending ? "One moment…" : "Send order"}
      </button>
    </form>
  );
}

// The slide-over cart: lines with quantity controls, the total and the order form.
export function CartDrawer(): ReactElement | null {
  const cart = useCart();
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!cart.open) {
      return () => {
        document.body.style.overflow = "";
      };
    }
    const opener = document.querySelector<HTMLElement>(":focus");
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        closeCart();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [cart.open]);

  if (!cart.open) {
    return null;
  }
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close cart"
        className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]"
        onClick={closeCart}
      />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        className="relative flex h-full w-full max-w-md flex-col bg-background outline-hidden"
      >
        <div className="flex items-center justify-between px-6 py-5">
          <span className="font-display text-lg font-bold">
            Cart{count === 0 ? "" : ` (${count})`}
          </span>
          <button
            type="button"
            aria-label="Close cart"
            className="text-2xl leading-none text-muted-foreground hover:text-foreground"
            onClick={closeCart}
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <CheckoutForm lines={cart.lines} />
        </div>
      </aside>
    </div>
  );
}
