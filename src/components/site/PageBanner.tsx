import type { ReactElement, ReactNode } from "react";

import { IMAGES } from "@/lib/site";

interface PageBannerProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly children?: ReactNode;
}

// The soft banner with the market-street photo that opens the smaller pages.
export function PageBanner({ eyebrow, title, children }: PageBannerProps): ReactElement {
  return (
    <section className="tint">
      <div className="wrap grid items-center gap-6 py-12 md:grid-cols-2">
        <img
          src={IMAGES.explore}
          alt="A busy market street in Juja"
          width={720}
          height={360}
          className="aspect-2/1 w-full rounded-3xl object-cover md:order-2"
        />
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 text-4xl md:text-5xl">{title}</h1>
          {children}
        </div>
      </div>
    </section>
  );
}
