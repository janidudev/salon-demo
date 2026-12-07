"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function TestimonialsSection() {
  const { testimonials } = clientConfig;
  const items = testimonials.items || [];
  const hasRealReviews = items.length > 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const cardsGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasRealReviews) return;
    const section = sectionRef.current;
    const grid = cardsGridRef.current;
    if (!section || !grid) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = grid.querySelectorAll("[data-testimonial-card]");
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              stagger: 0.09,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: grid,
                start: "top 86%",
                once: true,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [hasRealReviews]);

  const activeReview = hasRealReviews ? items[activeIndex] ?? items[0] : null;

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-primary)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 lg:pb-12">
          <div>
            <p className="type-eyebrow text-[var(--accent)]">
              {testimonials.eyebrow}
            </p>
            <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
              {testimonials.headline}
            </h2>
          </div>

          {!hasRealReviews ? (
            <p className="max-w-md rounded-[16px] bg-[var(--bg-surface)]/70 px-5 py-3.5 text-[14px] leading-[1.65] font-normal text-[var(--text-muted)]">
              {testimonials.emptyStateNote}
            </p>
          ) : items.length > 1 ? (
            <div className="flex items-center gap-3">
              <span className="type-numeral text-[var(--text-muted)]">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + items.length) % items.length
                  )
                }
                aria-label="Previous client reflection"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)]/80 text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % items.length)
                }
                aria-label="Next client reflection"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)]/80 text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : null}
        </div>

        {!hasRealReviews ? (
          /* Zero-Fabrication Mode: 3 Warm Borderless Editorial Review Slot Cards */
          <div
            ref={cardsGridRef}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {testimonials.slots.map((slot) => (
              <div
                key={slot.id}
                data-testimonial-card
                className="flex flex-col justify-between rounded-[22px] bg-[var(--bg-surface)]/65 p-7 sm:p-8 min-h-[240px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="type-numeral text-[var(--accent)]">
                      {slot.id}
                    </span>
                    <span className="rounded-full bg-[var(--bg-primary)]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {slot.serviceLabel}
                    </span>
                  </div>

                  <h3 className="mt-6 type-card-h3 text-[var(--text-ink)]">
                    {slot.statusLabel}
                  </h3>
                </div>

                <p className="mt-6 pt-2 text-[16px] leading-[1.7] font-normal text-[var(--text-muted)]">
                  {slot.guidance}
                </p>
              </div>
            ))}
          </div>
        ) : activeReview ? (
          /* Populated Verified Client Quote Slider with AnimatePresence */
          <div className="overflow-hidden rounded-[24px] bg-[var(--bg-surface)]/65 p-8 sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeReview.id || `${activeIndex}-${activeReview.author}`}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              >
                <blockquote className="max-w-4xl">
                  <p className="text-2xl sm:text-4xl font-medium leading-[1.12] tracking-[-0.045em] text-[var(--text-ink)]">
                    &ldquo;{activeReview.quote}&rdquo;
                  </p>
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-lg font-medium tracking-[-0.02em] text-[var(--accent)]">
                      {activeReview.author}
                    </span>
                    {activeReview.service ? (
                      <span className="text-sm text-[var(--text-muted)]">
                        · {activeReview.service}
                      </span>
                    ) : null}
                  </div>

                  {activeReview.source ? (
                    <span className="rounded-full bg-[var(--bg-primary)]/85 px-3.5 py-1 text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Verified via {activeReview.source}
                    </span>
                  ) : null}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </section>
  );
}
