import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { durationLabel } from "@/lib/catalog";
import type { Business, Product, Service } from "@/lib/catalog";
import { formatKsh } from "@/lib/pricing";

// A business in a listing grid.
export function BusinessCard({ business }: { readonly business: Business }): ReactElement {
  return (
    <Link to="/business/$slug" params={{ slug: business.slug }} className="card block">
      {business.photo_url === null ? (
        <div className="bg-brand aspect-4/3" />
      ) : (
        <img
          src={business.photo_url}
          alt={business.name}
          loading="lazy"
          className="aspect-4/3 w-full object-cover"
        />
      )}
      <div className="p-5">
        <p className="eyebrow">{business.category}</p>
        <p className="font-display mt-1 text-lg font-bold">{business.name}</p>
        <p className="text-[0.95rem] text-muted-foreground">{business.summary}</p>
        <p className="mt-2 text-[0.9rem] text-slate">{business.location}</p>
      </div>
    </Link>
  );
}

// A product in a listing grid.
export function ProductCard({ product }: { readonly product: Product }): ReactElement {
  return (
    <Link to="/products/$slug" params={{ slug: product.slug }} className="card block">
      {product.image_url === null ? (
        <div className="bg-soft aspect-square" />
      ) : (
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="aspect-square w-full object-cover"
        />
      )}
      <div className="p-4">
        <p className="font-bold">{product.name}</p>
        <p className="font-bold text-blue">{formatKsh(product.price)}</p>
        {product.in_stock ? null : <p className="text-[0.85rem] text-slate">Sold out</p>}
      </div>
    </Link>
  );
}

// A service in a listing grid.
export function ServiceCard({ service }: { readonly service: Service }): ReactElement {
  const duration = durationLabel(service.duration_minutes);
  return (
    <Link to="/services/$slug" params={{ slug: service.slug }} className="card block">
      {service.image_url === null ? (
        <div className="bg-brand aspect-4/3" />
      ) : (
        <img
          src={service.image_url}
          alt={service.name}
          loading="lazy"
          className="aspect-4/3 w-full object-cover"
        />
      )}
      <div className="p-5">
        {service.category === "" ? null : <p className="eyebrow">{service.category}</p>}
        <p className="font-display mt-1 text-lg font-bold">{service.name}</p>
        {service.tag_line === "" ? null : (
          <p className="text-[0.95rem] text-muted-foreground">{service.tag_line}</p>
        )}
        <p className="mt-2 font-bold text-blue">
          {service.price_is_from ? "From " : ""}
          {formatKsh(service.price)}
          {duration === "" ? "" : ` · ${duration}`}
        </p>
      </div>
    </Link>
  );
}
