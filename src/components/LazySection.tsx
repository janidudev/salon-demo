"use client";

import { useEffect, useRef, useState } from "react";

interface LazySectionProps {
  id: string;
  minHeight: number;
  contentVisibility?: boolean;
  children: React.ReactNode;
}

export function LazySection({
  id,
  minHeight,
  contentVisibility = false,
  children,
}: LazySectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (activated) return;

    // Activate immediately if current URL hash targets this section
    if (typeof window !== "undefined") {
      const currentHash = window.location.hash.replace(/^#/, "");
      if (
        currentHash === id ||
        (id === "services" && currentHash === "services-menu")
      ) {
        const raf = window.requestAnimationFrame(() => setActivated(true));
        return () => window.cancelAnimationFrame(raf);
      }
    }

    const handleActivateEvent = (event: Event) => {
      const targetId = (event as CustomEvent<string>).detail;
      if (
        targetId === id ||
        (id === "services" && targetId === "services-menu") ||
        targetId === "*"
      ) {
        setActivated(true);
      }
    };

    window.addEventListener("salon:activate-section", handleActivateEvent);

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setActivated(true));
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener(
          "salon:activate-section",
          handleActivateEvent
        );
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: "650px 0px" }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      window.removeEventListener("salon:activate-section", handleActivateEvent);
    };
  }, [activated, id]);

  return (
    <div
      ref={hostRef}
      id={activated ? undefined : id}
      style={
        activated
          ? contentVisibility
            ? {
                contentVisibility: "auto",
                containIntrinsicSize: `auto ${minHeight}px`,
              }
            : undefined
          : { minHeight: `${minHeight}px` }
      }
    >
      {activated ? children : null}
    </div>
  );
}
