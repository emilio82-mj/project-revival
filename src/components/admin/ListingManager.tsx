import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import {
  deleteListing,
  draftProblem,
  EMPTY_DRAFT,
  fetchListings,
  saveListing,
  uploadListingImage,
} from "@/lib/admin";
import type { ListingDraft, ListingKind } from "@/lib/admin";
import { OFFERINGS } from "@/lib/requests";
import { ALL_CATEGORIES, PRODUCT_CATEGORIES, SERVICE_CATEGORIES } from "@/lib/site";

type TextKey = Exclude<keyof ListingDraft, "id" | "flag">;

interface FieldSpec {
  readonly key: TextKey;
  readonly label: string;
  readonly input: "text" | "textarea" | "number" | "category" | "offering";
}

interface KindSpec {
  readonly singular: string;
  readonly flagLabel: string;
  readonly newFlag: boolean;
  readonly fields: ReadonlyArray<FieldSpec>;
}

const SPECS = {
  businesses: {
    fields: [
      { input: "text", key: "name", label: "Business name" },
      { input: "text", key: "summary", label: "Short summary" },
      { input: "textarea", key: "details", label: "About the business" },
      { input: "category", key: "category", label: "Category" },
      { input: "offering", key: "offering", label: "What it offers" },
      { input: "text", key: "location", label: "Location" },
      { input: "number", key: "price", label: "Prices from (KSh)" },
      { input: "text", key: "phone", label: "Phone" },
      { input: "text", key: "email", label: "Email" },
      { input: "text", key: "website", label: "Website" },
      { input: "text", key: "openingHours", label: "Opening hours" },
    ],
    flagLabel: "Feature on the home page",
    newFlag: false,
    singular: "business",
  },
  products: {
    fields: [
      { input: "text", key: "name", label: "Product name" },
      { input: "textarea", key: "details", label: "Description" },
      { input: "category", key: "category", label: "Category" },
      { input: "number", key: "price", label: "Price (KSh)" },
      { input: "number", key: "compareAtPrice", label: "Previous price (KSh), if on offer" },
    ],
    flagLabel: "In stock",
    newFlag: true,
    singular: "product",
  },
  services: {
    fields: [
      { input: "text", key: "name", label: "Service name" },
      { input: "text", key: "summary", label: "Tagline" },
      { input: "textarea", key: "details", label: "Description" },
      { input: "category", key: "category", label: "Category" },
      { input: "number", key: "price", label: "Price (KSh)" },
      { input: "number", key: "durationMinutes", label: "Duration (minutes)" },
      { input: "text", key: "location", label: "Location" },
    ],
    flagLabel: "Show the price as “From …”",
    newFlag: false,
    singular: "service",
  },
} satisfies Readonly<Record<ListingKind, KindSpec>>;

function categoriesFor(kind: ListingKind): ReadonlyArray<string> {
  switch (kind) {
    case "products": {
      return PRODUCT_CATEGORIES.map((category) => category.name);
    }
    case "services": {
      return SERVICE_CATEGORIES.map((category) => category.name);
    }
    case "businesses": {
      return ALL_CATEGORIES.map((category) => category.name);
    }
    default: {
      return [];
    }
  }
}

interface DraftFieldProps {
  readonly kind: ListingKind;
  readonly spec: FieldSpec;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

function DraftField({ kind, spec, value, onChange }: DraftFieldProps): ReactElement {
  const id = `listing-${spec.key}`;
  const label = (
    <label htmlFor={id} className="mb-1 block font-semibold">
      {spec.label}
    </label>
  );
  switch (spec.input) {
    case "textarea": {
      return (
        <div className="sm:col-span-2">
          {label}
          <textarea
            id={id}
            rows={4}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          />
        </div>
      );
    }
    case "category":
    case "offering": {
      const options = spec.input === "category" ? categoriesFor(kind) : OFFERINGS;
      return (
        <div>
          {label}
          <select
            id={id}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          >
            <option value="">Choose…</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      );
    }
    case "number":
    case "text": {
      return (
        <div>
          {label}
          <input
            id={id}
            type={spec.input}
            min={0}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          />
        </div>
      );
    }
    default: {
      return <div />;
    }
  }
}

interface EditorProps {
  readonly kind: ListingKind;
  readonly initial: ListingDraft;
  readonly onClose: () => void;
}

function ListingEditor({ kind, initial, onClose }: EditorProps): ReactElement {
  const spec: KindSpec = SPECS[kind];
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: async (next: ListingDraft) => {
      await saveListing(kind, next);
    },
    onError: (error) => {
      setProblem(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onClose();
    },
  });
  const upload = useMutation({
    mutationFn: uploadListingImage,
    onError: () => {
      setProblem("The photo could not be uploaded. Use an image under 5 MB.");
    },
    onSuccess: (imageUrl) => {
      setDraft((current) => ({ ...current, imageUrl }));
    },
  });

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const found = draftProblem(kind, draft);
    setProblem(found);
    if (found === null) {
      save.mutate(draft);
    }
  };

  return (
    <form onSubmit={submit} className="card mt-6 grid gap-4 p-6 sm:grid-cols-2">
      <p className="font-display text-xl font-bold sm:col-span-2">
        {initial.id === null ? `Add a ${spec.singular}` : `Edit ${initial.name}`}
      </p>
      {spec.fields.map((field) => (
        <DraftField
          key={field.key}
          kind={kind}
          spec={field}
          value={draft[field.key]}
          onChange={(value) => {
            setDraft({ ...draft, [field.key]: value });
          }}
        />
      ))}
      <div className="sm:col-span-2">
        <label htmlFor="listing-photo" className="mb-1 block font-semibold">
          Photo
        </label>
        <div className="flex flex-wrap items-center gap-4">
          {draft.imageUrl === "" ? null : (
            <img src={draft.imageUrl} alt="" className="size-20 rounded-xl object-cover" />
          )}
          <input
            id="listing-photo"
            type="file"
            accept="image/*"
            className="max-w-xs"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file !== undefined) {
                upload.mutate(file);
              }
            }}
          />
          {upload.isPending ? (
            <span className="text-sm text-muted-foreground">Uploading…</span>
          ) : null}
        </div>
      </div>
      <label className="flex items-center gap-3 font-semibold sm:col-span-2">
        <input
          type="checkbox"
          className="size-5"
          checked={draft.flag}
          onChange={(event) => {
            setDraft({ ...draft, flag: event.target.checked });
          }}
        />
        {spec.flagLabel}
      </label>
      {problem === null ? null : (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={save.isPending || upload.isPending}
        >
          {save.isPending ? "Saving…" : "Save"}
        </button>
        <button type="button" className="btn btn-light" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

// The owner's list of one kind of listing, with add, edit and delete.
export function ListingManager({ kind }: { readonly kind: ListingKind }): ReactElement {
  const spec: KindSpec = SPECS[kind];
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ListingDraft | null>(null);
  const listings = useQuery({
    queryFn: () => fetchListings(kind),
    queryKey: ["admin", "listings", kind],
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      await deleteListing(kind, id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });

  if (editing !== null) {
    return (
      <ListingEditor
        key={editing.id ?? "new"}
        kind={kind}
        initial={editing}
        onClose={() => {
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          setEditing({ ...EMPTY_DRAFT, flag: spec.newFlag });
        }}
      >
        Add a {spec.singular}
      </button>
      {listings.isPending ? <p className="mt-6 text-muted-foreground">Loading…</p> : null}
      {listings.isError ? (
        <p role="alert" className="mt-6 text-destructive">
          The listings could not be loaded.
        </p>
      ) : null}
      {remove.isError ? (
        <p role="alert" className="mt-6 text-destructive">
          That listing could not be deleted.
        </p>
      ) : null}
      {listings.data?.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Nothing here yet.</p>
      ) : null}
      <ul className="mt-6 grid gap-3">
        {(listings.data ?? []).map((listing) => (
          <li
            key={listing.id}
            className="card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4"
          >
            <div className="min-w-0">
              <p className="truncate font-bold">{listing.name}</p>
              <p className="truncate text-sm text-muted-foreground">
                {listing.category === "" ? "No category" : listing.category}
                {listing.price === "" ? "" : ` · KSh ${listing.price}`}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                className="btn btn-light btn-compact"
                onClick={() => {
                  setEditing(listing);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-light btn-compact text-destructive"
                disabled={remove.isPending}
                onClick={() => {
                  if (listing.id !== null && globalThis.confirm(`Delete ${listing.name}?`)) {
                    remove.mutate(listing.id);
                  }
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
