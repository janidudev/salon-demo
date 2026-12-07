"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { getGsap } from "@/lib/gsap";

interface BookingContextValue {
  selectedService: string;
  setSelectedService: (service: string) => void;
  selectServiceAndScroll: (serviceTitle: string, targetHref?: string) => void;
  scrollToHref: (href: string) => void;
  lockScroll: () => void;
  unlockScroll: () => void;
  preloaderDone: boolean;
  markPreloaderDone: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [selectedService, setSelectedService] = useState<string>("");
  const [preloaderDone, setPreloaderDone] = useState<boolean>(false);
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef<number>(0);

  const markPreloaderDone = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => {
      setPreloaderDone(true);
    }, 2300);

    return () => window.clearTimeout(safetyTimer);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const { gsap, ScrollTrigger } = getGsap();

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };

    lenis.on("scroll", onLenisScroll);

    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(tickerUpdate);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const lockScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
    }
  }, []);

  const unlockScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
  }, []);

  const scrollToHref = useCallback((href: string) => {
    if (!href) return;

    if (href.startsWith("#")) {
      const targetEl = document.querySelector(href);
      if (targetEl instanceof HTMLElement) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetEl, {
            offset: -80,
            duration: 1.05,
          });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
      return;
    }

    if (href.startsWith("http")) {
      window.open(href, "_blank", "noopener,noreferrer");
    }
  }, []);

  const selectServiceAndScroll = useCallback(
    (serviceTitle: string, targetHref = "#booking") => {
      setSelectedService(serviceTitle);
      scrollToHref(targetHref);
    },
    [scrollToHref]
  );

  return (
    <MotionConfig reducedMotion="user">
      <BookingContext.Provider
        value={{
          selectedService,
          setSelectedService,
          selectServiceAndScroll,
          scrollToHref,
          lockScroll,
          unlockScroll,
          preloaderDone,
          markPreloaderDone,
        }}
      >
        {children}
      </BookingContext.Provider>
    </MotionConfig>
  );
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return ctx;
}
