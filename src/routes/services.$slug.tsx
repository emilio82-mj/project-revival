import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { BookingForm } from "@/components/site/BookingForm";
import { durationLabel } from "@/lib/catalog";
import { getService } from "@/lib/catalog.functions";
import { formatKsh } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

function serviceQuery(slug: string) {
  return queryOptions({
    queryFn: async () => {
      const service = await getService({ data: { slug } });
      if (service === null) {
        throw notFound();
      }
      return service;
    },
    queryKey: ["listings", "service", slug],
  });
}

export const Route = createFileRoute("/services/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(serviceQuery(params.slug)),
  component: ServicePage,
  errorComponent: ListingError,
  notFoundComponent: ListingMissing,
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return { meta: [{ title: "Service | Emnoright" }, { content: "noindex", name: "robots" }] };
    }
    const description =
      loaderData.tag_line === ""
        ? `Book ${loaderData.name} with a local provider in Juja on Emnoright.`
        : loaderData.tag_line.slice(0, 155);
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
      <h1 className="text-3xl">We could not load this service</h1>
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
      <h1 className="mt-2 text-3xl">This service is no longer listed</h1>
      <Link to="/explore" search={{ type: "services" }} className="btn btn-primary mt-6">
        Browse services
      </Link>
    </section>
  );
}

function ServicePage() {
  const { slug } = Route.useParams();
  const { data: service } = useSuspenseQuery(serviceQuery(slug));
  const duration = durationLabel(service.duration_minutes);

  return (
    <div className="wrap section">
      <p className="mb-6">
        <Link to="/explore" search={{ type: "services" }} className="font-semibold text-blue">
          Back to services
        </Link>
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          {service.image_url === null ? (
            <div className="bg-brand aspect-4/3 rounded-3xl" />
          ) : (
            <img
              src={service.image_url}
              alt={service.name}
              fetchPriority="high"
              width={800}
              height={600}
              className="shadow-photo aspect-4/3 w-full rounded-3xl object-cover"
            />
          )}
          {service.category === "" ? null : <p className="eyebrow mt-5">{service.category}</p>}
          <h1 className="mt-1 text-3xl md:text-4xl">{service.name}</h1>
          {service.tag_line === "" ? null : (
            <p className="mt-1 text-muted-foreground">{service.tag_line}</p>
          )}
          <p className="mt-2 font-bold text-blue">
            {service.price_is_from ? "From " : ""}
            {formatKsh(service.price)}
            {duration === "" ? "" : ` · ${duration}`}
          </p>
          {service.location === "" ? null : (
            <p className="mt-1 text-sm text-slate">{service.location}</p>
          )}
          {service.description === "" ? null : (
            <div className="prose-lite mt-4">
              <p className="whitespace-pre-line">{service.description}</p>
            </div>
          )}
        </div>
        <BookingForm service={service} />
      </div>
    </div>
  );
}
