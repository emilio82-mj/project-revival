export type MetaTag =
  | { readonly title: string }
  | { readonly name: string; readonly content: string }
  | { readonly property: string; readonly content: string };

// Builds the head tags every content page sets: title, description and their share-card twins.
export function pageMeta(title: string, description: string): Array<MetaTag> {
  return [
    { title },
    { content: description, name: "description" },
    { content: title, property: "og:title" },
    { content: description, property: "og:description" },
    { content: "website", property: "og:type" },
    { content: "summary_large_image", name: "twitter:card" },
  ];
}
