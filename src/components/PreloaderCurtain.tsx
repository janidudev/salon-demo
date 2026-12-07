"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const STORAGE_KEY = `preloader_seen_${clientConfig.meta.slug}`;

function subscribeNoop() {
  return () => {};
}

function getClientSkipPreloader(): boolean {
  try {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const alreadySeen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    return prefersReducedMotion || alreadySeen;
  } catch {
    return false;
  }
}

function getServerSkipPreloader(): boolean {
  return false;
}

export function PreloaderCurtain() {
  const { markPreloaderDone } = useBooking();
  const skipPreloader = useSyncExternalStore(
    subscribeNoop,
    getClientSkipPreloader,
    getServerSkipPreloader
  );
  const [dismissed, setDismissed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const curtainRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (skipPreloader) {
      const raf = window.requestAnimationFrame(() => {
        markPreloaderDone();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const curtain = curtainRef.current;
    const frame = frameRef.current;
    const line = lineRef.current;

    if (!curtain || !frame || !line) {
      const raf = window.requestAnimationFrame(() => {
        setDismissed(true);
        markPreloaderDone();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore private browsing storage restriction
    }

    const { gsap } = getGsap();

    const safetyTimeout = window.setTimeout(() => {
      setDismissed(true);
      markPreloaderDone();
    }, 1250);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(safetyTimeout);
          setDismissed(true);
          markPreloaderDone();
        },
      });

      tl.fromTo(
        frame,
        { opacity: 0.4, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        0
      )
        .fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.52,
            ease: "power2.out",
            transformOrigin: "left center",
          },
          0.08
        )
        .to(
          curtain,
          {
            yPercent: -100,
            duration: 0.42,
            ease: "power3.inOut",
            onStart: () => {
              setExiting(true);
              markPreloaderDone();
            },
          },
          0.6
        );
    }, curtainRef);

    return () => {
      window.clearTimeout(safetyTimeout);
      ctx.revert();
    };
  }, [markPreloaderDone, skipPreloader]);

  if (skipPreloader || dismissed) {
    return null;
  }

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-[var(--bg-contrast)] text-[var(--text-on-contrast)] px-6 transition-none ${
        exiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <div
        ref={frameRef}
        className="w-full max-w-sm rounded-[24px] bg-[var(--bg-contrast-surface)]/45 px-8 py-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] sm:px-11 sm:py-10"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--bg-contrast-surface)] px-2.5 text-sm font-medium tracking-[-0.03em] text-[var(--text-on-contrast)]">
            {clientConfig.brand.shortMonogram}
          </span>
          <span className="type-eyebrow text-[var(--text-muted-on-contrast)]">
            {clientConfig.brand.city}
          </span>
        </div>

        <p className="mt-6 text-3xl sm:text-4xl font-medium leading-[1.1] tracking-[-0.045em] text-[var(--text-on-contrast)]">
          {clientConfig.brand.name}
        </p>

        <div className="mt-5 h-px w-full overflow-hidden bg-[var(--border-hairline-dark)]">
          <div
            ref={lineRef}
            className="h-full w-full origin-left bg-[var(--accent)]"
          />
        </div>
      </div>
    </div>
  );
}
