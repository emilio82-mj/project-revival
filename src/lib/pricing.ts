const KSH = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 });

// Formats an amount in Kenyan shillings, the only currency the marketplace shows.
export function formatKsh(amount: number): string {
  return `KSh ${KSH.format(amount)}`;
}

export interface PricedProduct {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly price: number;
  readonly in_stock: boolean;
}

export interface OrderLineInput {
  readonly productId: string;
  readonly quantity: number;
}

export interface OrderItem {
  readonly productId: string;
  readonly name: string;
  readonly slug: string;
  readonly unitPrice: number;
  readonly quantity: number;
  readonly lineTotal: number;
}

export type PricedOrder =
  | { readonly ok: true; readonly items: ReadonlyArray<OrderItem>; readonly total: number }
  | { readonly ok: false; readonly message: string };

// Prices an order from the catalog, never from what the browser sent: each line uses the
// product's current price, and a missing or sold-out product stops the order.
export function priceOrder(
  products: ReadonlyArray<PricedProduct>,
  lines: ReadonlyArray<OrderLineInput>,
): PricedOrder {
  if (lines.length === 0) {
    return { message: "Your cart is empty.", ok: false };
  }
  const items: Array<OrderItem> = [];
  for (const line of lines) {
    const product = products.find((candidate) => candidate.id === line.productId);
    if (product === undefined) {
      return { message: "A product in your cart is no longer sold.", ok: false };
    }
    if (!product.in_stock) {
      return { message: `${product.name} is sold out.`, ok: false };
    }
    items.push({
      lineTotal: product.price * line.quantity,
      name: product.name,
      productId: product.id,
      quantity: line.quantity,
      slug: product.slug,
      unitPrice: product.price,
    });
  }
  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  return { items, ok: true, total };
}

// A booking can only be requested for today or a later day.
export function isBookableDate(preferredDate: string, today: string): boolean {
  return preferredDate >= today;
}
