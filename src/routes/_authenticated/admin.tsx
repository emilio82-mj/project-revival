import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ListingManager } from "@/components/admin/ListingManager";
import { RequestsPanel } from "@/components/admin/RequestsPanel";
import { fetchIsAdmin } from "@/lib/account";
import { pageMeta } from "@/lib/seo";

const TABS = ["requests", "businesses", "products", "services"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS = {
  businesses: "Businesses",
  products: "Products",
  requests: "Requests",
  services: "Services",
} satisfies Readonly<Record<Tab, string>>;

export const Route = createFileRoute("/_authenticated/admin")({
  component: Admin,
  head: () => ({
    meta: [
      ...pageMeta("Manage marketplace | Emnoright", "Manage Emnoright listings and requests."),
      { content: "noindex", name: "robots" },
    ],
  }),
});

function Admin() {
  const { user } = Route.useRouteContext();
  const [tab, setTab] = useState<Tab>("requests");
  const admin = useQuery({
    queryFn: () => fetchIsAdmin(user.id),
    queryKey: ["account", "is-admin", user.id],
  });

  if (admin.isPending) {
    return <p className="wrap section text-muted-foreground">Checking your access…</p>;
  }
  if (admin.data !== true) {
    return (
      <section className="wrap section max-w-xl! text-center">
        <p className="eyebrow">Owner area</p>
        <h1 className="mt-2 text-3xl">This area is for the marketplace owner</h1>
        <p className="mt-3 text-muted-foreground">
          You are signed in as {user.email ?? user.name ?? "a member"}, and this account does not
          manage the marketplace.
        </p>
      </section>
    );
  }

  return (
    <section className="wrap section">
      <p className="eyebrow">Owner area</p>
      <h1 className="mt-2 text-3xl md:text-4xl">Manage marketplace</h1>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Sections">
        {TABS.map((option) => (
          <button
            key={option}
            type="button"
            className="chip"
            aria-pressed={tab === option}
            onClick={() => {
              setTab(option);
            }}
          >
            {TAB_LABELS[option]}
          </button>
        ))}
      </nav>
      {tab === "requests" ? <RequestsPanel /> : <ListingManager key={tab} kind={tab} />}
    </section>
  );
}
