import { createFileRoute } from "@tanstack/react-router";

import { PageBanner } from "@/components/site/PageBanner";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  component: Terms,
  head: () => ({
    meta: pageMeta(
      "Terms of Use | Emnoright",
      "The terms for using the Emnoright marketplace in Juja, Kenya.",
    ),
  }),
});

function Terms() {
  return (
    <>
      <PageBanner eyebrow="Legal" title="Terms of Use">
        <p className="text-muted-foreground">Last updated 3 December 2026</p>
      </PageBanner>
      <section className="wrap section prose-lite max-w-[46rem]!">
        <p>
          These are general terms for using Emnoright. They should be reviewed by the owner and
          legal counsel before launch.
        </p>
        <h2>The marketplace</h2>
        <p>
          Emnoright connects customers with local providers in Juja. Providers are responsible for
          their listings, prices, products and services. Dealings are between you and the provider.
        </p>
        <h2>Accounts</h2>
        <p>Keep your login details safe. You are responsible for activity on your account.</p>
        <h2>Providers</h2>
        <p>
          Listings must be accurate and lawful. We may remove listings that are misleading or
          unsafe.
        </p>
        <h2>Orders, bookings and payments</h2>
        <p>
          Orders and booking requests are sent to the provider, who confirms them with you and
          arranges payment. Prices are shown in Kenyan shillings (KSh).
        </p>
        <h2>Acceptable use</h2>
        <p>Do not misuse the site, attempt to disrupt it, or post unlawful content.</p>
        <h2>Liability</h2>
        <p>
          We provide the marketplace as is and are not liable for the actions of providers or
          customers, to the extent the law allows.
        </p>
        <h2>Governing law</h2>
        <p>These terms are governed by the laws of Kenya.</p>
        <h2>Contact</h2>
        <p>
          Questions:{" "}
          <a href={`mailto:${EMAIL}`} className="break-all text-blue">
            {EMAIL}
          </a>
          .
        </p>
      </section>
    </>
  );
}
