"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { domAnimation, LazyMotion } from "framer-motion";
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

  // Desktop-only Lenis smooth scroll initialized cleanly after preloader reveal
  useEffect(() => {
    if (!preloaderDone) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia(
      "(pointer: fine) and (hover: hover)"
    ).matches;

    if (prefersReducedMotion || !isFinePointer) {
      return;
    }

    const { gsap, ScrollTrigger } = getGsap();

    const lenis = new Lenis({
      lerp: 0.1,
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
  }, [preloaderDone]);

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
      window.dispatchEvent(
        new CustomEvent<string>("salon:activate-section", { detail: "*" })
      );

      const performScroll = () => {
        const targetEl = document.querySelector(href);
        if (!(targetEl instanceof HTMLElement)) return;

        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetEl, {
            offset: -80,
            duration: 0.95,
            onComplete: () => {
              const finalEl = document.querySelector(href);
              if (finalEl instanceof HTMLElement && lenisRef.current) {
                const delta = finalEl.getBoundingClientRect().top - 80;
                if (Math.abs(delta) > 24) {
                  lenisRef.current.scrollTo(finalEl, {
                    offset: -80,
                    duration: 0.35,
                  });
                }
              }
            },
          });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          window.setTimeout(() => {
            const finalEl = document.querySelector(href);
            if (finalEl instanceof HTMLElement) {
              const delta = finalEl.getBoundingClientRect().top;
              if (Math.abs(delta) > 40) {
                finalEl.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }
          }, 350);
        }
      };

      window.setTimeout(() => {
        window.requestAnimationFrame(performScroll);
      }, 90);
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
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return ctx;
}
