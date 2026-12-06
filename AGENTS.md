<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs ESLint, then Oxlint with the strict rule set in
`tools/oxlint/strict.ts`, which `oxlint.config.ts` loads. Run it after
changing code and fix each finding in the code: do not disable a rule, add an
ignore, or add a cast to make it pass. The set is stricter than a usual React
setup: no `as` casts, `any` or `console`; named imports, not `import * as`;
return types on exports; braces on every `if`; explicit conditions
(`value !== null`, not `value`). Some rules read types, so fix type errors
first. `oxlint.config.ts` turns off the rules the starter files and
`src/components/ui/` break as shipped: add nothing to those lists. Oxlint
skips the files Lovable Cloud and Lovable Auth generate under
`src/integrations/`. Both tools skip the Lovable Emails files
(`src/routes/lovable/email/`, `src/routes/email/unsubscribe.ts`,
`src/lib/email-templates/`), companion apps (`expo/`, `mobile/`, `desktop/`),
`.lovable/` and agent tooling folders. The script reports ESLint errors only;
formatting is a warning, which `bunx eslint .` shows and `bunx eslint --fix .`
applies. Oxlint runs only after ESLint passes. When Lovable reports a `lint`
build error, that is this script failing after your last edit. The rules
belong to this project, so change one only when the user asks for a different
standard. Only Oxlint loads `tools/oxlint/`, `@cloudflare/oxlint-config`,
`@oxlint/plugins` and `oxlint-tsgolint`, so keep them even when a tool reports
them unused.

## Architecture

- Public listing reads go through `src/lib/catalog.functions.ts` (server functions over a publishable-key client in `catalog.server.ts`), loaded with route loaders. Why: pages render on the server and are crawlable.
- Visitor writes (contact, registration, order, booking) go through `src/lib/requests.functions.ts`, validated by the zod schemas in `requests.ts` and inserted with the service-role client; those tables have no anon or user insert policy. Why: guests can submit without widening RLS, and a signed-in user's id comes from the verified session only.
- Orders are priced on the server by `priceOrder` in `src/lib/pricing.ts` from catalog rows, never from prices the browser sends. Why: the cart lives in `localStorage` and is untrusted.
- Owner tools (`/admin`) use the browser Cloud client; RLS with `has_role(auth.uid(), 'admin')` enforces access. Roles live in `public.user_roles` and are granted by migration or SQL only, never from app code. Why: no self-promotion path.
- Sign-in is Lovable Auth (`lovable.auth`), wired through `src/hooks/use-auth-actions.ts`; never call `supabase.auth`. Signed-in pages live under `src/routes/_authenticated/`.
- Listing photos are in the private `listing-images` bucket and served by `src/routes/api/listing-image.$.ts`, which reads one validated file name with the service-role client; store that route's path in `image_url`/`photo_url`. Storage has no anon read policy. Why: public buckets are blocked in this workspace, and visitors must not list the bucket.
- Search-param schemas use `z.unknown().transform(...)` with a fallback, not zod `.catch()`. Why: oxlint reads `.catch()` as a promise chain, and a bad URL value must not fail the page.
- Styling: brand tokens (oklch) and the `.btn`, `.card`, `.chip`, `.wrap`, `.section` classes live in `src/styles.css`; pages use those instead of hard-coded colours. Site images are Lovable Assets pointers under `src/assets/`, listed in `src/lib/site.ts`.
- Comments above functions are `//` lines, not JSDoc blocks. Why: the lint rules require full `@param`/`@returns` tags on every JSDoc block.
- Links and files that come from listing data pass through `src/lib/safe-links.ts` before use: websites render only as http(s) links, and the photo route serves only the photo types listed there. Why: listing data is entered by hand or imported, and it is shown on the site's own address.
