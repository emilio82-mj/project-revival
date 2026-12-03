import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { EmptyState } from "@/components/site/EmptyState";
import { BusinessCard, ProductCard, ServiceCard } from "@/components/site/ListingCards";
import { Reveal } from "@/components/site/Reveal";
import { getHomeListings } from "@/lib/catalog.functions";
import { pageMeta } from "@/lib/seo";
import { ALL_CATEGORIES, IMAGES } from "@/lib/site";

const homeListingsQuery = queryOptions({
  queryFn: () => getHomeListings(),
  queryKey: ["listings", "home"],
});

const STEPS = [
  {
    number: "1",
    text: "Browse local businesses, products and services in Juja, or search for exactly what you need.",
    title: "Discover",
  },
  {
    number: "2",
    text: "Open a business profile, see what it offers and get in touch directly.",
    title: "Connect",
  },
  {
    number: "3",
    text: "Buy a product or book a service with the provider, close to campus and home.",
    title: "Get it done",
  },
] as const;

const REASONS = [
  { text: "Every listing is a business in or around Juja.", title: "Local first" },
  {
    text: "Built around the needs of JKUAT students and Juja residents.",
    title: "Made for students",
  },
  {
    text: "Register your business and let customers find you.",
    title: "Simple for providers",
  },
] as const;

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  component: Index,
  errorComponent: HomeError,
  head: () => ({
    meta: pageMeta(
      "Emnoright | Discover Juja's local marketplace",
      "Discover trusted local businesses, products and services in Juja. Connect with providers, explore opportunities and get what you need, all in one place.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeListingsQuery),
});

function HomeError({ reset }: ErrorComponentProps) {
  return (
    <section className="wrap section text-center">
      <h1 className="text-3xl">We could not load the marketplace</h1>
      <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={reset}>
        Try again
      </button>
    </section>
  );
}

function Index() {
  const { data } = useSuspenseQuery(homeListingsQuery);

  return (
    <>
      <section className="hero" aria-label="Welcome">
        <img
          className="hero-img"
          src={IMAGES.hero}
          alt="Students and shoppers walking along a busy Juja street lined with local shops"
          width={1600}
          height={1000}
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="wrap hero-copy">
          <p className="eyebrow rise">Think Innovation. Build Better.</p>
          <h1 className="rise rise-2">Discover Juja. Connect Locally. Shop Smarter.</h1>
          <p className="rise rise-3">
            Discover trusted local businesses, products and services in Juja. Connect with
            providers, explore opportunities and get what you need, all in one place.
          </p>
          <div className="rise rise-4 flex flex-wrap gap-3">
            <Link to="/explore" className="btn btn-primary">
              Explore Marketplace
            </Link>
            <Link to="/for-business" className="btn btn-soft">
              Register Your Business
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <p className="eyebrow">Browse by category</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Find what you need in Juja</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {ALL_CATEGORIES.map((category) => (
              <Link
                key={category.name}
                to="/explore"
                search={{ category: category.name }}
                className="card relative block"
              >
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  width={480}
                  height={360}
                  className="aspect-4/3 w-full object-cover"
                />
                <p className="p-3 text-[0.95rem] font-bold">{category.name}</p>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section tint">
        <Reveal className="wrap">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Featured</p>
              <h2 className="mt-2 text-3xl md:text-4xl">Featured Businesses</h2>
            </div>
            <Link to="/explore" search={{ type: "businesses" }} className="font-semibold text-blue">
              See all
            </Link>
          </div>
          <div className="mt-8">
            {data.featured.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-3">
                {data.featured.map((business) => (
                  <BusinessCard key={business.id} business={business} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No featured businesses yet"
                text="Be one of the first local businesses on Emnoright. Register your business and get found by students and residents in Juja."
              />
            )}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Shop</p>
              <h2 className="mt-2 text-3xl md:text-4xl">Popular Products</h2>
            </div>
            <Link to="/explore" search={{ type: "products" }} className="font-semibold text-blue">
              See all
            </Link>
          </div>
          <div className="mt-8">
            {data.products.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {data.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No products listed yet"
                text="Local sellers are joining soon. If you sell electronics, jewellery, academic supplies or clothing in Juja, list your products here."
                cta="Start selling"
              />
            )}
          </div>
        </Reveal>
      </section>

      <section className="section tint">
        <Reveal className="wrap">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Book</p>
              <h2 className="mt-2 text-3xl md:text-4xl">Popular Services</h2>
            </div>
            <Link to="/explore" search={{ type: "services" }} className="font-semibold text-blue">
              See all
            </Link>
          </div>
          <div className="mt-8">
            {data.services.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-3">
                {data.services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No services listed yet"
                text="Laundry, barbers, nails and beauty, graphic design and accommodation providers can list their services here."
                cta="Offer your services"
              />
            )}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <p className="eyebrow">New on Emnoright</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Recently Added</h2>
          <div className="mt-8">
            {data.recent.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-3">
                {data.recent.map((business) => (
                  <BusinessCard key={business.id} business={business} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing added yet"
                text="New businesses will appear here as soon as they join."
              />
            )}
          </div>
        </Reveal>
      </section>

      <section className="section navy-band">
        <Reveal className="wrap">
          <p className="eyebrow text-sky!">How it works</p>
          <h2 className="mt-2 text-3xl md:text-4xl">How Emnoright Works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="rounded-3xl bg-white/7 p-6">
                <p className="bg-brand font-display flex size-12 items-center justify-center rounded-full text-xl font-bold">
                  {step.number}
                </p>
                <p className="font-display mt-4 text-xl font-bold">{step.title}</p>
                <p className="text-on-navy-soft">{step.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap grid items-center gap-10 md:grid-cols-2">
          <img
            src={IMAGES.about}
            alt="Two students buying from a local shop owner in Juja"
            loading="lazy"
            width={900}
            height={700}
            className="shadow-photo aspect-9/7 w-full rounded-3xl object-cover"
          />
          <div>
            <p className="eyebrow">Why choose Emnoright</p>
            <h2 className="mt-2 text-3xl md:text-4xl">A marketplace that knows Juja</h2>
            <div className="mt-6 space-y-5">
              {REASONS.map((reason) => (
                <div key={reason.title}>
                  <p className="font-display text-lg font-bold">{reason.title}</p>
                  <p className="text-muted-foreground">{reason.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section tint">
        <Reveal className="wrap">
          <div className="bg-cta grid items-center gap-8 overflow-hidden rounded-3xl md:grid-cols-2">
            <div className="p-8 md:p-12">
              <p className="eyebrow text-sky!">For business</p>
              <h2 className="mt-2 text-3xl text-white! md:text-4xl">Become a Business Provider</h2>
              <p className="mt-3 text-on-navy">
                Reach students and residents of Juja. Register your business and tell us what you
                offer, and we will be in touch to set up your listing.
              </p>
              <Link to="/for-business" className="btn btn-primary mt-6">
                Register Your Business
              </Link>
            </div>
            <img
              src={IMAGES.provider}
              alt="A local tailor at work in her Juja shop"
              loading="lazy"
              width={900}
              height={700}
              className="size-full min-h-[260px] object-cover"
            />
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <p className="eyebrow">Reviews</p>
          <h2 className="mt-2 text-3xl md:text-4xl">What customers say</h2>
          <div className="mt-8">
            <EmptyState
              title="No reviews yet"
              text="Reviews from real customers will appear here once people start using Emnoright."
              cta="Explore the marketplace"
              to="/explore"
            />
          </div>
        </Reveal>
      </section>
    </>
  );
}
