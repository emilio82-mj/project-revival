import { useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface RevealProps {
  readonly children: ReactNode;
  readonly className?: string;
}

// Fades its content up the first time it scrolls into view. Without scripts, or with reduced
// motion, the content is simply visible.
export function Reveal({ children, className }: RevealProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    if (ref.current !== null) {
      observer.observe(ref.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={cn("reveal", shown ? "in" : "", className)}>
      {children}
    </div>
  );
}
