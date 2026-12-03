import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { lovable } from "@/integrations/lovable-client";

const LOCALE = "en";
const ERROR_ROUTE = "/login";

export interface AuthActions {
  readonly error: string | null;
  readonly signIn: (callbackURL: string) => void;
  readonly signUp: (callbackURL: string) => void;
  readonly signOut: () => void;
  readonly openAccount: () => void;
}

// Sign-in, sign-up, sign-out and account controls. Each starts straight from the click, so the
// browser allows the sign-in window, then reloads the session the pages read.
export function useAuthActions(): AuthActions {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const settle = (pending: Promise<{ readonly error: Error | null }>, failure: string): void => {
    pending
      .then(async (result) => {
        if (result.error === null) {
          setError(null);
          await router.invalidate();
        } else {
          setError(failure);
        }
        return result;
      })
      .catch(() => {
        setError(failure);
      });
  };

  return {
    error,
    openAccount: () => {
      const result = lovable.auth.openAccount({ locale: LOCALE });
      setError(result.error === null ? null : "The account page could not be opened.");
    },
    signIn: (callbackURL) => {
      settle(
        lovable.auth.signIn({ callbackURL, errorCallbackURL: ERROR_ROUTE, locale: LOCALE }),
        "Sign-in did not complete. Please try again.",
      );
    },
    signOut: () => {
      settle(lovable.auth.signOut({ callbackURL: "/" }), "Sign-out did not complete.");
    },
    signUp: (callbackURL) => {
      settle(
        lovable.auth.signUp({ callbackURL, errorCallbackURL: ERROR_ROUTE, locale: LOCALE }),
        "Sign-up did not complete. Please try again.",
      );
    },
  };
}
