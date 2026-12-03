import { createFileRoute } from "@tanstack/react-router";

import { ContactForm } from "@/components/site/ContactForm";
import { PageBanner } from "@/components/site/PageBanner";
import { pageMeta } from "@/lib/seo";
import { EMAIL } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  component: Contact,
  head: () => ({
    meta: pageMeta(
      "Contact Emnoright | Juja marketplace",
      "Get in touch with the Emnoright team about the Juja marketplace, listings or partnerships.",
    ),
  }),
});

function Contact() {
  return (
    <>
      <PageBanner eyebrow="Contact" title="Get in touch">
        <p className="mt-3 max-w-xl text-muted-foreground">
          Questions about the marketplace, a listing or a partnership? Send a message or email us at{" "}
          <a href={`mailto:${EMAIL}`} className="font-semibold break-all text-blue">
            {EMAIL}
          </a>
          .
        </p>
      </PageBanner>
      <section className="wrap section max-w-[40rem]!">
        <ContactForm />
      </section>
    </>
  );
}
