import { createFileRoute } from "@tanstack/react-router";

import { PageBanner } from "@/components/site/PageBanner";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
  head: () => ({
    meta: pageMeta(
      "Privacy Policy | Emnoright",
      "How Emnoright collects, uses and protects personal data, in line with the Kenya Data Protection Act, 2019.",
    ),
  }),
});

function Privacy() {
  return (
    <>
      <PageBanner eyebrow="Legal" title="Privacy Policy">
        <p className="text-muted-foreground">Last updated 3 December 2026</p>
      </PageBanner>
      <section className="wrap section prose-lite max-w-[46rem]!">
        <p>
          Emnoright (&quot;we&quot;) is a local marketplace for Juja, Kenya. We process personal
          data in line with the Kenya Data Protection Act, 2019. This is a general policy for the
          marketplace and should be reviewed by the owner and legal counsel before launch.
        </p>
        <h2>What we collect</h2>
        <ul>
          <li>
            Details you give us in forms: name, email, phone number, business details and messages.
          </li>
          <li>Account details if you sign up: name, email and login information.</li>
          <li>Order and booking details when you buy or book through the site.</li>
          <li>Basic technical data, such as pages visited, to keep the site working.</li>
        </ul>
        <h2>Why we use it</h2>
        <ul>
          <li>To reply to your messages and register businesses.</li>
          <li>To provide accounts, orders and bookings.</li>
          <li>To keep the marketplace safe and improve it.</li>
        </ul>
        <h2>Sharing</h2>
        <p>
          We share data only with service providers that run the site, accounts, orders and
          bookings, with the provider you buy from or book with, and where the law requires. We do
          not sell personal data.
        </p>
        <h2>Your rights</h2>
        <p>
          Under the Kenya Data Protection Act, 2019 you may ask to access, correct or delete your
          personal data, object to its processing, and withdraw consent. You may also complain to
          the Office of the Data Protection Commissioner.
        </p>
        <h2>Retention and security</h2>
        <p>
          We keep data only as long as needed for the purposes above and use reasonable safeguards
          to protect it.
        </p>
        <h2>Contact</h2>
        <p>
          For privacy requests, email{" "}
          <a href={`mailto:${EMAIL}`} className="break-all text-blue">
            {EMAIL}
          </a>
          .
        </p>
      </section>
    </>
  );
}
