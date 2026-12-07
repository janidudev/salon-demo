"use client";

import { useEffect, useRef, useState } from "react";
import { useBooking } from "@/context/BookingContext";

export function ScrollProgressRail() {
  const { preloaderDone } = useBooking();
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    if (!preloaderDone) return;

    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let maxTravel = Math.max(1, track.clientHeight - thumb.clientHeight);
    let rafId = 0;
    let idleTimer: number | null = null;

    const measure = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      maxTravel = Math.max(1, track.clientHeight - thumb.clientHeight);
    };

    const paintThumb = () => {
      rafId = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const y = progress * maxTravel;
      thumb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(paintThumb);
      }
      setScrolling(true);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setScrolling(false);
      }, 900);
    };

    const onResize = () => {
      measure();
      paintThumb();
    };

    measure();
    paintThumb();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onResize)
        : null;
    resizeObserver?.observe(document.documentElement);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [preloaderDone]);

  if (!preloaderDone) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-progress-rail"
      className={`pointer-events-none fixed right-2 sm:right-3.5 top-1/2 z-30 -translate-y-1/2 transition-opacity duration-300 ${
        scrolling ? "opacity-100" : "opacity-45"
      }`}
    >
      <div
        ref={trackRef}
        className="relative h-28 sm:h-36 w-[3px] overflow-hidden rounded-full bg-[#1D1815]/14"
      >
        <div
          ref={thumbRef}
          className="h-7 sm:h-9 w-full rounded-full bg-[#B28C68]"
          style={{ transform: "translate3d(0, 0, 0)" }}
        />
      </div>
    </div>
  );
}
