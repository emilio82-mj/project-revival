import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactElement, ReactNode } from "react";

import { fetchRequests, REQUEST_STATUSES, setRequestStatus } from "@/lib/admin";
import { formatKsh } from "@/lib/pricing";

function when(timestamp: string): string {
  return new Date(timestamp).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
}

interface GroupProps {
  readonly title: string;
  readonly count: number;
  readonly children: ReactNode;
}

function Group({ title, count, children }: GroupProps): ReactElement {
  return (
    <section className="mt-10">
      <h2 className="text-2xl">
        {title} ({count})
      </h2>
      {count === 0 ? <p className="mt-3 text-muted-foreground">Nothing yet.</p> : null}
      <ul className="mt-4 grid gap-3">{children}</ul>
    </section>
  );
}

interface StatusSelectProps {
  readonly table: "orders" | "booking_requests";
  readonly id: string;
  readonly status: string;
}

function StatusSelect({ table, id, status }: StatusSelectProps): ReactElement {
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: async (next: string) => {
      await setRequestStatus(table, id, next);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "requests"] });
    },
  });
  return (
    <select
      aria-label="Status"
      className="mt-3 max-w-48"
      value={status}
      disabled={update.isPending}
      onChange={(event) => {
        update.mutate(event.target.value);
      }}
    >
      {REQUEST_STATUSES.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

// Everything visitors sent in, for the owner to follow up on.
export function RequestsPanel(): ReactElement {
  const requests = useQuery({ queryFn: fetchRequests, queryKey: ["admin", "requests"] });

  if (requests.isPending) {
    return <p className="mt-6 text-muted-foreground">Loading…</p>;
  }
  if (requests.isError) {
    return (
      <p role="alert" className="mt-6 text-destructive">
        The requests could not be loaded.
      </p>
    );
  }
  const { bookings, messages, orders, registrations } = requests.data;

  return (
    <div>
      <Group title="Orders" count={orders.length}>
        {orders.map((order) => (
          <li key={order.id} className="card p-4">
            <p className="font-bold">
              {order.customer_name} · {formatKsh(order.total)}
            </p>
            <p className="text-sm break-words text-muted-foreground">
              {when(order.created_at)} · {order.email} · {order.phone}
            </p>
            <p className="mt-2 text-sm break-words">{JSON.stringify(order.items)}</p>
            {order.note === null ? null : <p className="mt-2 text-sm">Note: {order.note}</p>}
            <StatusSelect table="orders" id={order.id} status={order.status} />
          </li>
        ))}
      </Group>
      <Group title="Booking requests" count={bookings.length}>
        {bookings.map((booking) => (
          <li key={booking.id} className="card p-4">
            <p className="font-bold">
              {booking.service_name} · {booking.preferred_date} at {booking.preferred_time}
            </p>
            <p className="text-sm break-words text-muted-foreground">
              {booking.customer_name} · {booking.participants} people · {booking.email} ·{" "}
              {booking.phone}
            </p>
            {booking.note === null ? null : <p className="mt-2 text-sm">Note: {booking.note}</p>}
            <StatusSelect table="booking_requests" id={booking.id} status={booking.status} />
          </li>
        ))}
      </Group>
      <Group title="Business registrations" count={registrations.length}>
        {registrations.map((registration) => (
          <li key={registration.id} className="card p-4">
            <p className="font-bold">
              {registration.business_name} · {registration.offering}
            </p>
            <p className="text-sm break-words text-muted-foreground">
              {when(registration.created_at)} · {registration.contact_name} · {registration.email}
              {registration.phone === null ? "" : ` · ${registration.phone}`}
            </p>
            {registration.category === null ? null : (
              <p className="mt-2 text-sm">Category: {registration.category}</p>
            )}
            {registration.about === null ? null : (
              <p className="mt-2 text-sm whitespace-pre-line">{registration.about}</p>
            )}
          </li>
        ))}
      </Group>
      <Group title="Contact messages" count={messages.length}>
        {messages.map((message) => (
          <li key={message.id} className="card p-4">
            <p className="font-bold">{message.name}</p>
            <p className="text-sm break-words text-muted-foreground">
              {when(message.created_at)} · {message.email}
              {message.phone === null ? "" : ` · ${message.phone}`}
            </p>
            <p className="mt-2 text-sm whitespace-pre-line">{message.message}</p>
          </li>
        ))}
      </Group>
    </div>
  );
}
