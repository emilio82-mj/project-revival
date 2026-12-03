import { createFileRoute, redirect } from "@tanstack/react-router";

// The services list lives on Explore; this keeps the old /services address working.
export const Route = createFileRoute("/services/")({
  beforeLoad: () => {
    throw redirect({ search: { type: "services" }, statusCode: 301, to: "/explore" });
  },
});
