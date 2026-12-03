import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { EMAIL, IMAGES } from "@/lib/site";

// The navy footer with the brand line and the marketplace and company links.
export function SiteFooter(): ReactElement {
  return (
    <footer className="navy-band">
      <div className="wrap grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <img src={IMAGES.mark} alt="" width={48} height={48} loading="lazy" className="size-12" />
          <p className="font-display mt-4 text-xl font-bold">Emnoright</p>
          <p className="max-w-[26rem] text-on-navy-soft">
            Think Innovation. Build Better. A local digital marketplace for Juja, connecting
            students and residents with trusted local businesses.
          </p>
          <p className="mt-3">
            <a href={`mailto:${EMAIL}`} className="text-sky">
              {EMAIL}
            </a>
          </p>
        </div>
        <div>
          <p className="font-bold">Marketplace</p>
          <ul className="mt-3 space-y-2 text-on-navy-soft">
            <li>
              <Link to="/explore">Explore</Link>
            </li>
            <li>
              <Link to="/explore" search={{ type: "products" }}>
                Products
              </Link>
            </li>
            <li>
              <Link to="/explore" search={{ type: "services" }}>
                Services
              </Link>
            </li>
            <li>
              <Link to="/for-business">For Business</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Company</p>
          <ul className="mt-3 space-y-2 text-on-navy-soft">
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/help">Help and FAQ</Link>
            </li>
            <li>
              <Link to="/privacy">Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms">Terms</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap pb-8 text-sm text-on-navy-faint">
        &copy; 2026 Emnoright. All rights reserved.
      </div>
    </footer>
  );
}
