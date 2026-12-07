"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function BridalSection() {
  const { selectServiceAndScroll } = useBooking();
  const { bridal, services } = clientConfig;
  const sectionRef = useRef<HTMLElement>(null);
  const leftPortraitRef = useRef<HTMLDivElement>(null);
  const rightPortraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
        () => {
          if (leftPortraitRef.current) {
            gsap.fromTo(
              leftPortraitRef.current,
              { y: 24 },
              {
                y: -26,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                },
              }
            );
          }

          if (rightPortraitRef.current) {
            gsap.fromTo(
              rightPortraitRef.current,
              { y: -20 },
              {
                y: 28,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                },
              }
            );
          }
        }
      );
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const bridalServiceTitle =
    services.find((s) => s.title.toLowerCase().includes("bridal"))?.title ??
    services[3]?.title ??
    bridal.ctaLabel;

  return (
    <section
      id="bridal"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-surface)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Bridal Portrait (GSAP scroll drift) */}
          <div className="lg:col-span-3 flex items-start">
            <div
              ref={leftPortraitRef}
              className="w-full max-w-[360px] lg:max-w-none aspect-[3/4] overflow-hidden rounded-[22px] bg-[var(--bg-primary)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.14)] will-change-transform"
            >
              <img
                src={bridal.leftImagePath}
                alt={bridal.headline}
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Centre Bridal Narrative & 01-04 Milestones */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="type-eyebrow text-[var(--accent)]">
              {bridal.eyebrow}
            </p>

            <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
              {bridal.headline}
            </h2>

            <p className="mt-5 type-body text-[var(--text-muted)]">
              {bridal.intro}
            </p>

            <div className="mt-8 space-y-3">
              {bridal.highlights.map((item) => (
                <motion.div
                  key={item.step}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 rounded-[16px] bg-[var(--bg-primary)]/60 p-4 sm:px-5 transition-colors hover:bg-[var(--bg-primary)]/85"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span className="type-numeral text-[var(--accent)] shrink-0">
                      {item.step}
                    </span>
                    <h3 className="text-lg sm:text-xl font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-[15px] sm:text-[16px] leading-[1.7] font-normal text-[var(--text-muted)]">
                    {item.note}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-8">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                onClick={() =>
                  selectServiceAndScroll(bridalServiceTitle, "#booking")
                }
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--bg-contrast)] px-7 py-3.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>{bridal.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </motion.button>
            </div>
          </div>

          {/* Right Offset Bridal Portrait (GSAP opposing scroll drift) */}
          <div className="lg:col-span-3 flex items-end justify-end">
            <div
              ref={rightPortraitRef}
              className="w-full max-w-[360px] lg:max-w-none lg:mt-24 aspect-[4/5] overflow-hidden rounded-[22px] bg-[var(--bg-primary)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.14)] will-change-transform"
            >
              <img
                src={bridal.rightImagePath}
                alt={bridal.headline}
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
