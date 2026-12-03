import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { useAuthActions } from "@/hooks/use-auth-actions";
import { pageMeta } from "@/lib/seo";

// Search params come from the address bar, so a bad value is dropped instead of failing the page.
const optionalText = z
  .unknown()
  .transform((value) => {
    const parsed = z.string().max(500).safeParse(value);
    return parsed.success ? parsed.data : undefined;
  })
  .optional();

const loginSearchSchema = z.object({
  error: optionalText,
  // The sign-in service names this search param; it is not ours to rename.
  error_description: optionalText,
  mode: z
    .unknown()
    .transform((value) => (value === "signup" ? "signup" : "login"))
    .default("login"),
  returnTo: optionalText,
});

function safeReturnPath(returnTo: string | undefined): string {
  if (returnTo?.startsWith("/") === true && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return "/account";
}

export const Route = createFileRoute("/login")({
  validateSearch: loginSearchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.session !== null && search.error === undefined) {
      throw redirect({ href: safeReturnPath(search.returnTo) });
    }
  },
  component: Login,
  head: () => ({
    meta: [
      ...pageMeta("Log in | Emnoright", "Log in or create your Emnoright account."),
      { content: "noindex", name: "robots" },
    ],
  }),
});

function failureMessage(code: string): string {
  return code === "access_denied"
    ? "This account is not allowed to sign in here."
    : "Sign-in did not complete.";
}

function Login() {
  const search = Route.useSearch();
  const auth = useAuthActions();
  const destination = safeReturnPath(search.returnTo);
  const signupFirst = search.mode === "signup";

  return (
    <section className="wrap section max-w-md! text-center">
      <p className="eyebrow">Account</p>
      <h1 className="mt-2 text-4xl">Welcome</h1>
      <p className="mt-3 text-muted-foreground">
        Log in or create an account to keep track of your orders and bookings.
      </p>
      {search.error === undefined ? null : (
        <div role="alert" className="mt-6 rounded-2xl bg-danger-soft p-4 text-danger-ink">
          <p className="font-semibold">{failureMessage(search.error)}</p>
          {search.error_description === undefined ? null : <p>{search.error_description}</p>}
          <p>Please try again.</p>
        </div>
      )}
      {auth.error === null ? null : (
        <p role="alert" className="mt-6 rounded-2xl bg-danger-soft p-4 text-danger-ink">
          {auth.error}
        </p>
      )}
      <div className="mt-8 grid gap-3">
        <button
          type="button"
          className={signupFirst ? "btn btn-light" : "btn btn-primary"}
          onClick={() => {
            auth.signIn(destination);
          }}
        >
          Log in
        </button>
        <button
          type="button"
          className={signupFirst ? "btn btn-primary" : "btn btn-light"}
          onClick={() => {
            auth.signUp(destination);
          }}
        >
          Create account
        </button>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        You enter your email and password on our secure sign-in page, where you can also reset a
        forgotten password.
      </p>
    </section>
  );
}
