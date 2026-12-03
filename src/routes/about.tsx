import { createFileRoute, Link } from "@tanstack/react-router";

import { pageMeta } from "@/lib/seo";
import { IMAGES } from "@/lib/site";

const VALUES = [
  { text: "Everything here is about Juja and the people who live and work in it.", title: "Local" },
  {
    text: "We want customers and providers to deal with each other with confidence.",
    title: "Trusted",
  },
  { text: "Find what you need, or list what you offer, in a few steps.", title: "Simple" },
] as const;

export const Route = createFileRoute("/about")({
  component: About,
  head: () => ({
    meta: pageMeta(
      "About Emnoright | Juja's local marketplace",
      "Emnoright is a local digital marketplace for Juja, Kenya. Think Innovation. Build Better.",
    ),
  }),
});

function About() {
  return (
    <>
      <section className="wrap section grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="mt-2 text-4xl md:text-5xl">Think Innovation. Build Better.</h1>
          <p className="mt-4 text-body-ink">
            Emnoright is a local digital marketplace for Juja. We help students and residents
            discover trusted local businesses, products and services, and we help local providers be
            found.
          </p>
          <p className="mt-3 text-body-ink">
            Our audience is the JKUAT community and everyone who lives and works in Juja. Our
            products and services range from electronics and academic supplies to laundry, hair and
            beauty, graphic design and accommodation.
          </p>
        </div>
        <img
          src={IMAGES.about}
          alt="Students buying from a local shop owner in Juja"
          width={900}
          height={700}
          fetchPriority="high"
          className="shadow-photo aspect-9/7 w-full rounded-3xl object-cover"
        />
      </section>
      <section className="section tint">
        <div className="wrap grid gap-6 md:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="card p-6">
              <p className="font-display text-xl font-bold">{value.title}</p>
              <p className="mt-2 text-muted-foreground">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap section text-center">
        <h2 className="text-3xl">Be part of it</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/explore" className="btn btn-primary">
            Explore Marketplace
          </Link>
          <Link to="/for-business" className="btn btn-light">
            Register Your Business
          </Link>
        </div>
      </section>
    </>
  );
}
