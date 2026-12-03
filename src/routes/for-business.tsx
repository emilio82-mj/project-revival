import { createFileRoute } from "@tanstack/react-router";

import { RegistrationForm } from "@/components/site/RegistrationForm";
import { pageMeta } from "@/lib/seo";
import { EMAIL, IMAGES } from "@/lib/site";

const POINTS = [
  "Be found by JKUAT students and Juja residents",
  "List products, services or both",
  "Customers contact you directly",
  "Registration is a simple request, and we help you set up",
] as const;

export const Route = createFileRoute("/for-business")({
  component: ForBusiness,
  head: () => ({
    meta: pageMeta(
      "Register your business on Emnoright | Juja",
      "Local providers in Juja: register your business on Emnoright and reach students and residents looking for products and services.",
    ),
  }),
});

function ForBusiness() {
  return (
    <>
      <section className="navy-band">
        <div className="wrap grid items-center gap-8 py-14 md:grid-cols-2">
          <div>
            <p className="eyebrow text-sky!">For business</p>
            <h1 className="mt-2 text-4xl md:text-5xl">Grow your Juja business with Emnoright</h1>
            <ul className="mt-5 space-y-2 text-on-navy">
              {POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          <img
            src={IMAGES.provider}
            alt="A local tailor at work in her Juja shop"
            width={900}
            height={700}
            fetchPriority="high"
            className="aspect-9/7 w-full rounded-3xl object-cover"
          />
        </div>
      </section>
      <section className="wrap section max-w-[40rem]!" id="register">
        <h2 className="text-3xl">Register your business</h2>
        <p className="mb-6 mt-2 text-muted-foreground">
          Tell us about your business and we will contact you to complete your listing. You can also
          email <span className="break-all">{EMAIL}</span>.
        </p>
        <RegistrationForm />
      </section>
    </>
  );
}
