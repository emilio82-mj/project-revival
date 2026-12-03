import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// Every page in this folder needs a signed-in visitor; guests are sent to log in and come back.
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context, location }) => {
    if (context.session === null) {
      throw redirect({ search: { returnTo: location.href }, to: "/login" });
    }
    return { user: context.session.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
