import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { getBusiness } from "@/lib/catalog.functions";
import { formatKsh } from "@/lib/pricing";
import { safeWebsiteUrl } from "@/lib/safe-links";
import { pageMeta } from "@/lib/seo";
import { IMAGES } from "@/lib/site";

function businessQuery(slug: string) {
  return queryOptions({
    queryFn: async () => {
      const business = await getBusiness({ data: { slug } });
      if (business === null) {
        throw notFound();
      }
      return business;
    },
    queryKey: ["listings", "business", slug],
  });
}

export const Route = createFileRoute("/business/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(businessQuery(params.slug)),
  component: BusinessPage,
  errorComponent: ListingError,
  notFoundComponent: ListingMissing,
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return { meta: [{ title: "Business | Emnoright" }, { content: "noindex", name: "robots" }] };
    }
    const description =
      loaderData.summary === ""
        ? `Find ${loaderData.name} on Emnoright, the local marketplace for Juja.`
        : loaderData.summary.slice(0, 155);
    const meta = pageMeta(`${loaderData.name} in Juja | Emnoright`, description);
    return {
      meta:
        loaderData.photo_url?.startsWith("https://") === true
          ? [
              ...meta,
              { content: loaderData.photo_url, property: "og:image" },
              { content: loaderData.photo_url, name: "twitter:image" },
            ]
          : meta,
    };
  },
});

function ListingError({ reset }: ErrorComponentProps) {
  return (
    <section className="wrap section text-center">
      <h1 className="text-3xl">We could not load this business</h1>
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
      <h1 className="mt-2 text-3xl">This business is not on Emnoright</h1>
      <Link to="/explore" search={{ type: "businesses" }} className="btn btn-primary mt-6">
        Browse businesses
      </Link>
    </section>
  );
}

function BusinessPage() {
  const { slug } = Route.useParams();
  const { data: business } = useSuspenseQuery(businessQuery(slug));
  const website = safeWebsiteUrl(business.website);

  return (
    <>
      <section className="navy-band">
        <div className="wrap grid items-center gap-8 py-12 md:grid-cols-2">
          <div>
            <p className="eyebrow text-sky!">{business.category}</p>
            <h1 className="mt-2 text-4xl">{business.name}</h1>
            <p className="mt-3 text-on-navy">{business.summary}</p>
            <p className="mt-3 text-on-navy-faint">{business.location}</p>
          </div>
          <img
            src={business.photo_url ?? IMAGES.explore}
            alt={business.photo_url === null ? "A Juja market street" : business.name}
            fetchPriority="high"
            width={900}
            height={675}
            className="aspect-4/3 w-full rounded-3xl object-cover"
          />
        </div>
      </section>
      <section className="wrap section grid gap-10 md:grid-cols-3">
        <div className="prose-lite md:col-span-2">
          <p className="whitespace-pre-line">
            {business.about === "" ? business.summary : business.about}
          </p>
        </div>
        <aside className="card h-fit p-6">
          <p className="font-display text-lg font-bold">Contact</p>
          <ul className="mt-3 space-y-2">
            {business.phone === null ? null : (
              <li>
                Phone:{" "}
                <a href={`tel:${business.phone}`} className="text-blue">
                  {business.phone}
                </a>
              </li>
            )}
            {business.email === null ? null : (
              <li>
                Email:{" "}
                <a href={`mailto:${business.email}`} className="break-all text-blue">
                  {business.email}
                </a>
              </li>
            )}
            {website === null ? null : (
              <li>
                <a href={website} className="text-blue" rel="noopener noreferrer">
                  Website
                </a>
              </li>
            )}
            {business.opening_hours === null ? null : <li>Hours: {business.opening_hours}</li>}
            {business.price_from === null ? null : (
              <li>Prices from {formatKsh(business.price_from)}</li>
            )}
          </ul>
        </aside>
      </section>
    </>
  );
}
