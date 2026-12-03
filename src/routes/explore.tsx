import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import type { SubmitEvent } from "react";

import { EmptyState } from "@/components/site/EmptyState";
import { BusinessCard, ProductCard, ServiceCard } from "@/components/site/ListingCards";
import { exploreSearchSchema, hasFilters, LISTING_TYPES } from "@/lib/catalog";
import type { ExploreSearch } from "@/lib/catalog";
import { getExploreResults } from "@/lib/catalog.functions";
import { pageMeta } from "@/lib/seo";
import { ALL_CATEGORIES, IMAGES } from "@/lib/site";

const TAB_LABELS = {
  all: "All",
  businesses: "Businesses",
  products: "Products",
  services: "Services",
} as const;

function exploreQuery(search: ExploreSearch) {
  return queryOptions({
    queryFn: () => getExploreResults({ data: search }),
    queryKey: ["listings", "explore", search],
  });
}

export const Route = createFileRoute("/explore")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(exploreQuery(deps)),
  component: Explore,
  errorComponent: ExploreError,
  head: () => ({
    meta: pageMeta(
      "Explore Juja's businesses, products and services | Emnoright",
      "Search and filter local businesses, products and services in Juja by category, location and price.",
    ),
  }),
});

function ExploreError({ reset }: ErrorComponentProps) {
  return (
    <section className="wrap section">
      <p role="alert" className="rounded-2xl bg-danger-soft p-4 text-danger-ink">
        We could not load the results. Please refresh the page or try again in a moment.
      </p>
      <button type="button" className="btn btn-primary mt-6" onClick={reset}>
        Try again
      </button>
    </section>
  );
}

function amountText(value: number | undefined): string {
  return value === undefined ? "" : String(value);
}

function FilterForm({ search }: { readonly search: ExploreSearch }) {
  const navigate = Route.useNavigate();
  const [draft, setDraft] = useState({
    category: search.category,
    location: search.location,
    max: amountText(search.max),
    min: amountText(search.min),
    q: search.q,
    sort: search.sort,
  });

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const next = exploreSearchSchema.parse({
      ...draft,
      max: draft.max === "" ? undefined : draft.max,
      min: draft.min === "" ? undefined : draft.min,
      type: search.type,
    });
    navigate({ search: next, to: "." }).catch(() => {
      setDraft(draft);
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-mist p-4 md:grid-cols-6">
      <div className="md:col-span-2">
        <label className="mb-1 block font-semibold" htmlFor="q">
          Search
        </label>
        <input
          id="q"
          type="search"
          placeholder="Name or keyword"
          value={draft.q}
          onChange={(event) => {
            setDraft({ ...draft, q: event.target.value });
          }}
        />
      </div>
      <div>
        <label className="mb-1 block font-semibold" htmlFor="category">
          Category
        </label>
        <select
          id="category"
          value={draft.category}
          onChange={(event) => {
            setDraft({ ...draft, category: event.target.value });
          }}
        >
          <option value="">All categories</option>
          {ALL_CATEGORIES.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block font-semibold" htmlFor="location">
          Location
        </label>
        <input
          id="location"
          placeholder="e.g. Juja town"
          value={draft.location}
          onChange={(event) => {
            setDraft({ ...draft, location: event.target.value });
          }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block font-semibold" htmlFor="min">
            Min KSh
          </label>
          <input
            id="min"
            type="number"
            min={0}
            value={draft.min}
            onChange={(event) => {
              setDraft({ ...draft, min: event.target.value });
            }}
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold" htmlFor="max">
            Max KSh
          </label>
          <input
            id="max"
            type="number"
            min={0}
            value={draft.max}
            onChange={(event) => {
              setDraft({ ...draft, max: event.target.value });
            }}
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block font-semibold" htmlFor="sort">
          Sort by
        </label>
        <select
          id="sort"
          value={draft.sort}
          onChange={(event) => {
            setDraft({ ...draft, sort: exploreSearchSchema.shape.sort.parse(event.target.value) });
          }}
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: low to high</option>
          <option value="priceHigh">Price: high to low</option>
          <option value="name">Name A to Z</option>
        </select>
      </div>
      <div className="flex gap-3 md:col-span-6">
        <button className="btn btn-primary" type="submit">
          Apply filters
        </button>
        <Link className="btn btn-light" to="/explore">
          Clear
        </Link>
      </div>
    </form>
  );
}

function Explore() {
  const search = Route.useSearch();
  const { data } = useSuspenseQuery(exploreQuery(search));
  const total = data.businesses.length + data.products.length + data.services.length;
  const filtered = hasFilters(search);

  return (
    <>
      <section className="relative min-h-[260px] overflow-clip">
        <img
          src={IMAGES.explore}
          alt="A busy market street in Juja"
          width={1600}
          height={560}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-navy/55 to-navy/90" />
        <div className="wrap relative py-14">
          <p className="eyebrow text-sky!">Explore</p>
          <h1 className="mt-2 text-4xl text-white! md:text-5xl">Explore the Marketplace</h1>
          <p className="text-on-navy">Businesses, products and services in Juja.</p>
        </div>
      </section>
      <section className="wrap py-8">
        <FilterForm key={JSON.stringify(search)} search={search} />
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Result type">
          {LISTING_TYPES.map((type) => (
            <Link
              key={type}
              className="chip"
              to="/explore"
              search={{ ...search, type }}
              data-selected={search.type === type}
            >
              {TAB_LABELS[type]}
            </Link>
          ))}
        </nav>
        <p className="mt-6 text-muted-foreground" aria-live="polite">
          {total} result{total === 1 ? "" : "s"}
        </p>

        {total === 0 ? (
          <div className="mt-6">
            {filtered ? (
              <EmptyState
                title="Nothing matches your search"
                text="Try fewer filters or a different keyword."
                cta="Clear filters"
                to="/explore"
              />
            ) : (
              <EmptyState
                title="The marketplace is just getting started"
                text="No listings have been added yet. Local businesses can register now and be the first to appear here."
              />
            )}
          </div>
        ) : null}
        {data.businesses.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-2xl">Businesses</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-3">
              {data.businesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          </div>
        ) : null}
        {data.products.length > 0 ? (
          <div className="mt-10">
            <h2 className="text-2xl">Products</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {data.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : null}
        {data.services.length > 0 ? (
          <div className="mt-10">
            <h2 className="text-2xl">Services</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-3">
              {data.services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
