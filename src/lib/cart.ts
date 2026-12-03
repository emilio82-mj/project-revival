import { useSyncExternalStore } from "react";
import { z } from "zod";

const STORAGE_KEY = "emnoright-cart";

const lineSchema = z.object({
  imageUrl: z.string().nullable(),
  name: z.string(),
  price: z.number().nonnegative(),
  productId: z.string(),
  quantity: z.number().int().min(1).max(99),
  slug: z.string(),
});

export type CartLine = z.infer<typeof lineSchema>;

export interface CartState {
  readonly lines: ReadonlyArray<CartLine>;
  readonly open: boolean;
}

const EMPTY: CartState = { lines: [], open: false };
const listeners = new Set<() => void>();
let state: CartState = EMPTY;
let loaded = false;

function emit(next: CartState, persist: boolean): void {
  state = next;
  if (persist) {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.lines));
  }
  for (const listener of listeners) {
    listener();
  }
}

function load(): void {
  if (loaded) {
    return;
  }
  loaded = true;
  const stored = globalThis.localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    return;
  }
  try {
    const parsed = z.array(lineSchema).safeParse(JSON.parse(stored));
    if (parsed.success) {
      state = { ...state, lines: parsed.data };
    }
  } catch {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  }
}

function subscribe(listener: () => void): () => void {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot(): CartState {
  return state;
}

function serverSnapshot(): CartState {
  return EMPTY;
}

// Adds a product to the cart, or raises its quantity when it is already there, and opens the cart.
export function addToCart(line: CartLine): void {
  const existing = state.lines.find((candidate) => candidate.productId === line.productId);
  const lines =
    existing === undefined
      ? [...state.lines, line]
      : state.lines.map((candidate) =>
          candidate.productId === line.productId
            ? { ...candidate, quantity: Math.min(99, candidate.quantity + line.quantity) }
            : candidate,
        );
  emit({ lines, open: true }, true);
}

// Sets a line's quantity; a quantity below one removes the line.
export function setQuantity(productId: string, quantity: number): void {
  const lines =
    quantity < 1
      ? state.lines.filter((line) => line.productId !== productId)
      : state.lines.map((line) =>
          line.productId === productId ? { ...line, quantity: Math.min(99, quantity) } : line,
        );
  emit({ ...state, lines }, true);
}

// Empties the cart after an order was placed.
export function clearCart(): void {
  emit({ ...state, lines: [] }, true);
}

// Opens or closes the cart panel.
export function setCartOpen(open: boolean): void {
  emit({ ...state, open }, false);
}

// The cart total, from the prices saved with each line. The server prices the order again.
export function cartTotal(lines: ReadonlyArray<CartLine>): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

// Subscribes a component to the cart. Empty during server rendering; filled once in the browser.
export function useCart(): CartState {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
