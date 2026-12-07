"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { clientConfig } from "@/lib/config";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function FaqSection() {
  const { faqs } = clientConfig;
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqs.items[0]?.id ?? null
  );

  return (
    <section
      id="faqs"
      className="relative z-10 bg-[var(--bg-surface)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Sticky Intro & Portrait */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 z-20">
              <p className="type-eyebrow text-[var(--accent)]">
                {faqs.eyebrow}
              </p>

              <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
                {faqs.headline}
              </h2>

              <p className="mt-4 max-w-md type-body text-[var(--text-muted)]">
                {faqs.intro}
              </p>

              <div className="relative mt-8 aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[22px] bg-[var(--bg-primary)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.14)]">
                <Image
                  src={faqs.imagePath}
                  alt={faqs.headline}
                  fill
                  sizes="(max-width: 1024px) 90vw, 360px"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Right 01-08 Soft Accordion */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="space-y-3">
              {faqs.items.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `faq-answer-${faq.id}`;

                return (
                  <div
                    key={faq.id}
                    className={`rounded-[18px] px-6 transition-colors ${
                      isOpen
                        ? "bg-[var(--bg-primary)]"
                        : "bg-[var(--bg-primary)]/75 hover:bg-[var(--bg-primary)]"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-start justify-between gap-4 py-5 sm:py-6 text-left transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)]"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="type-numeral text-[var(--accent)] shrink-0">
                          {faq.id}
                        </span>
                        <span className="text-xl sm:text-2xl font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                          {faq.question}
                        </span>
                      </div>

                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-ink)] transition-colors">
                        {isOpen ? (
                          <Minus className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <Plus className="h-4 w-4" strokeWidth={1.5} />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <m.div
                          key={panelId}
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pl-9 pr-4">
                            <p className="type-body text-[var(--text-muted)]">
                              {faq.answer}
                            </p>
                          </div>
                        </m.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
