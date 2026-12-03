import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

interface EmptyStateProps {
  readonly title: string;
  readonly text: string;
  readonly cta?: string;
  readonly to?: "/for-business" | "/explore";
}

// The friendly panel a section shows while it has no listings yet.
export function EmptyState({
  title,
  text,
  cta = "Register your business",
  to = "/for-business",
}: EmptyStateProps): ReactElement {
  return (
    <div className="bg-soft rounded-3xl px-6 py-12 text-center">
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{text}</p>
      <Link to={to} className="btn btn-primary mt-6">
        {cta}
      </Link>
    </div>
  );
}
