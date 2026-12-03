import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { useAuthActions } from "@/hooks/use-auth-actions";
import { fetchIsAdmin, fetchMyBookings, fetchMyOrders } from "@/lib/account";
import { formatKsh } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/account")({
  component: Account,
  head: () => ({
    meta: [
      ...pageMeta("My account | Emnoright", "Your Emnoright account, orders and bookings."),
      { content: "noindex", name: "robots" },
    ],
  }),
});

function Account() {
  const { user } = Route.useRouteContext();
  const auth = useAuthActions();
  const admin = useQuery({
    queryFn: () => fetchIsAdmin(user.id),
    queryKey: ["account", "is-admin", user.id],
  });
  const orders = useQuery({
    queryFn: () => fetchMyOrders(user.id),
    queryKey: ["account", "orders", user.id],
  });
  const bookings = useQuery({
    queryFn: () => fetchMyBookings(user.id),
    queryKey: ["account", "bookings", user.id],
  });
  const displayName = user.name ?? user.email ?? "Member";

  return (
    <section className="wrap section max-w-2xl!">
      <h1 className="text-3xl">My account</h1>
      <div className="card mt-8 p-8">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          {user.image === undefined || user.image === null ? (
            <span className="font-display flex size-16 items-center justify-center rounded-full bg-mist text-xl font-bold">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          ) : (
            <img src={user.image} alt="" className="size-16 rounded-full object-cover" />
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{displayName}</p>
            {user.email === undefined ? null : (
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            )}
          </div>
        </div>
        {auth.error === null ? null : (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {auth.error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-light" onClick={auth.openAccount}>
            Manage account
          </button>
          <button type="button" className="btn btn-light" onClick={auth.signOut}>
            Log out
          </button>
          {admin.data === true ? (
            <Link to="/admin" className="btn btn-primary">
              Manage marketplace
            </Link>
          ) : null}
        </div>
      </div>

      <h2 className="mt-12 text-2xl">My orders</h2>
      {orders.isError ? (
        <p role="alert" className="mt-3 text-destructive">
          Your orders could not be loaded.
        </p>
      ) : null}
      {orders.data?.length === 0 ? (
        <p className="mt-3 text-muted-foreground">You have not ordered anything yet.</p>
      ) : null}
      <ul className="mt-4 grid gap-3">
        {(orders.data ?? []).map((order) => (
          <li key={order.id} className="card flex flex-wrap justify-between gap-2 p-4">
            <span className="font-semibold">{order.created_at.slice(0, 10)}</span>
            <span>{formatKsh(order.total)}</span>
            <span className="text-muted-foreground">{order.status}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">My bookings</h2>
      {bookings.isError ? (
        <p role="alert" className="mt-3 text-destructive">
          Your bookings could not be loaded.
        </p>
      ) : null}
      {bookings.data?.length === 0 ? (
        <p className="mt-3 text-muted-foreground">You have not booked anything yet.</p>
      ) : null}
      <ul className="mt-4 grid gap-3">
        {(bookings.data ?? []).map((booking) => (
          <li key={booking.id} className="card flex flex-wrap justify-between gap-2 p-4">
            <span className="font-semibold">{booking.service_name}</span>
            <span>
              {booking.preferred_date} at {booking.preferred_time}
            </span>
            <span className="text-muted-foreground">{booking.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
