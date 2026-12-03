import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";

import { useAuthActions } from "@/hooks/use-auth-actions";
import { lovable } from "@/integrations/lovable-client";
import { setCartOpen, useCart } from "@/lib/cart";
import { IMAGES, NAV_LINKS } from "@/lib/site";

function SearchForm({
  id,
  onDone,
}: {
  readonly id: string;
  readonly onDone: () => void;
}): ReactElement {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onDone();
    navigate({ search: { q: term.trim().slice(0, 100) }, to: "/explore" }).catch(() => {
      setTerm("");
    });
  };

  return (
    <form role="search" onSubmit={submit}>
      <input
        id={id}
        type="search"
        placeholder="Search Juja"
        aria-label="Search the marketplace"
        className="rounded-full!"
        value={term}
        onChange={(event) => {
          setTerm(event.target.value);
        }}
      />
    </form>
  );
}

function CartButton(): ReactElement {
  const cart = useCart();
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <button
      type="button"
      aria-label={count === 0 ? "Open cart" : `Open cart, ${count} items`}
      className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-mist"
      onClick={() => {
        setCartOpen(true);
      }}
    >
      <ShoppingBag aria-hidden="true" className="size-5" />
      {count === 0 ? null : (
        <span className="bg-brand absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full text-xs font-bold text-primary-foreground">
          {count}
        </span>
      )}
    </button>
  );
}

// The sticky site header: logo, main links, search, the account controls and the cart.
export function SiteHeader(): ReactElement {
  const session = lovable.auth.useSession();
  const auth = useAuthActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session.data?.user;
  const closeMenu = (): void => {
    setMenuOpen(false);
  };

  return (
    <header className="shadow-header sticky top-0 z-40 bg-background/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link to="/" aria-label="Emnoright home" className="flex shrink-0 items-center">
          <img
            src={IMAGES.logo}
            alt="Emnoright"
            width={284}
            height={184}
            className="h-[46px] w-auto"
          />
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="font-semibold hover:text-blue">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden w-[210px] md:block">
            <SearchForm id="header-search" onDone={closeMenu} />
          </div>
          {user === undefined ? (
            <>
              <button
                type="button"
                className="hidden px-2 font-semibold hover:text-blue sm:block"
                onClick={() => {
                  auth.signIn("/account");
                }}
              >
                Log in
              </button>
              <button
                type="button"
                className="btn btn-primary btn-compact hidden sm:inline-flex"
                onClick={() => {
                  auth.signUp("/account");
                }}
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              <Link to="/account" className="hidden px-2 font-semibold hover:text-blue sm:block">
                {user.name ?? user.email ?? "My account"}
              </Link>
              <button
                type="button"
                className="btn btn-light btn-compact hidden sm:inline-flex"
                onClick={auth.signOut}
              >
                Log out
              </button>
            </>
          )}
          <CartButton />
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mist lg:hidden"
            onClick={() => {
              setMenuOpen(!menuOpen);
            }}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>
      {auth.error === null ? null : (
        <p role="alert" className="bg-danger-soft px-4 py-2 text-center text-sm text-danger-ink">
          {auth.error}
        </p>
      )}
      {menuOpen ? (
        <div className="wrap relative lg:hidden">
          <div className="shadow-panel absolute right-5 top-2 w-72 rounded-3xl bg-background p-4">
            <div className="mb-3">
              <SearchForm id="menu-search" onDone={closeMenu} />
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block rounded-2xl px-3 py-3 font-semibold hover:bg-mist"
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ))}
            {user === undefined ? (
              <>
                <button
                  type="button"
                  className="block w-full rounded-2xl px-3 py-3 text-left font-semibold hover:bg-mist"
                  onClick={() => {
                    auth.signIn("/account");
                  }}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className="btn btn-primary mt-2 w-full"
                  onClick={() => {
                    auth.signUp("/account");
                  }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/account"
                  className="block rounded-2xl px-3 py-3 font-semibold hover:bg-mist"
                  onClick={closeMenu}
                >
                  My account
                </Link>
                <button type="button" className="btn btn-light mt-2 w-full" onClick={auth.signOut}>
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
