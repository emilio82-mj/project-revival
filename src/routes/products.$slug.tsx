import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";

import { addToCart } from "@/lib/cart";
import { getProduct } from "@/lib/catalog.functions";
import { formatKsh } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

function productQuery(slug: string) {
  return queryOptions({
    queryFn: async () => {
      const product = await getProduct({ data: { slug } });
      if (product === null) {
        throw notFound();
      }
      return product;
    },
    queryKey: ["listings", "product", slug],
  });
}

export const Route = createFileRoute("/products/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.slug)),
  component: ProductPage,
  errorComponent: ListingError,
  notFoundComponent: ListingMissing,
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return { meta: [{ title: "Product | Emnoright" }, { content: "noindex", name: "robots" }] };
    }
    const description =
      loaderData.description === ""
        ? `Buy ${loaderData.name} from a local seller in Juja on Emnoright.`
        : loaderData.description.slice(0, 155);
    const meta = pageMeta(`${loaderData.name} | Emnoright`, description);
    return {
      meta:
        loaderData.image_url?.startsWith("https://") === true
          ? [
              ...meta,
              { content: loaderData.image_url, property: "og:image" },
              { content: loaderData.image_url, name: "twitter:image" },
            ]
          : meta,
    };
  },
});

function ListingError({ reset }: ErrorComponentProps) {
  return (
    <section className="wrap section text-center">
      <h1 className="text-3xl">We could not load this product</h1>
      <button type="button" className="btn btn-primary mt-6" onClick={reset}>
        Try again
      </button>
    </section>
  );
}

function ListingMissing() {
  return (
    <section className="wrap section text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-2 text-3xl">This product is no longer listed</h1>
      <Link to="/explore" search={{ type: "products" }} className="btn btn-primary mt-6">
        Browse products
      </Link>
    </section>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="wrap section">
      <p className="mb-6">
        <Link to="/explore" search={{ type: "products" }} className="font-semibold text-blue">
          Back to products
        </Link>
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        {product.image_url === null ? (
          <div className="bg-soft aspect-square rounded-3xl" />
        ) : (
          <img
            src={product.image_url}
            alt={product.name}
            fetchPriority="high"
            width={800}
            height={800}
            className="shadow-photo aspect-square w-full rounded-3xl object-cover"
          />
        )}
        <div>
          {product.category === "" ? null : <p className="eyebrow">{product.category}</p>}
          <h1 className="mt-1 text-3xl md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-2xl font-bold text-blue">
            {formatKsh(product.price)}
            {product.compare_at_price === null ? null : (
              <span className="ml-3 text-base text-slate line-through">
                {formatKsh(product.compare_at_price)}
              </span>
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-4 rounded-full bg-mist px-4 py-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                className="px-1 text-lg"
                disabled={quantity <= 1}
                onClick={() => {
                  setQuantity(quantity - 1);
                }}
              >
                −
              </button>
              <span className="tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                className="px-1 text-lg"
                disabled={quantity >= 99}
                onClick={() => {
                  setQuantity(quantity + 1);
                }}
              >
                +
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!product.in_stock}
              onClick={() => {
                addToCart({
                  imageUrl: product.image_url,
                  name: product.name,
                  price: product.price,
                  productId: product.id,
                  quantity,
                  slug: product.slug,
                });
              }}
            >
              {product.in_stock ? "Add to cart" : "Sold out"}
            </button>
          </div>
          {product.description === "" ? null : (
            <div className="prose-lite mt-8">
              <p className="whitespace-pre-line">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
