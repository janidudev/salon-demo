"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function ExtensionsSection() {
  const { selectServiceAndScroll } = useBooking();
  const { extensions, services } = clientConfig;
  const [activeTechId, setActiveTechId] = useState(
    extensions.techniques[0]?.id ?? ""
  );
  const sectionRef = useRef<HTMLElement>(null);
  const detailImgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const detail = detailImgRef.current;
    if (!section || !detail) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
        () => {
          gsap.fromTo(
            detail,
            { y: 28 },
            {
              y: -32,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
                onToggle: ({ isActive }) => {
                  detail.style.willChange = isActive ? "transform" : "auto";
                },
              },
            }
          );

          return () => {
            detail.style.willChange = "auto";
          };
        }
      );
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const activeTech =
    extensions.techniques.find((t) => t.id === activeTechId) ??
    extensions.techniques[0];

  const extensionServiceTitle =
    services.find((s) => s.title.toLowerCase().includes("extension"))?.title ??
    services[2]?.title ??
    extensions.ctaLabel;

  return (
    <section
      id="extensions"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-primary)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Copy & Interactive Pill Tabs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="type-eyebrow text-[var(--accent)]">
              {extensions.eyebrow}
            </p>

            <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
              {extensions.headline}
            </h2>

            <p className="mt-5 max-w-xl type-body text-[var(--text-muted)]">
              {extensions.intro}
            </p>

            {/* 4 Interactive Rounded Pill Tabs with sliding layoutId pill */}
            <div
              role="tablist"
              aria-label="Extension technique highlights"
              className="mt-8 flex flex-wrap gap-2.5"
            >
              {extensions.techniques.map((tech, idx) => {
                const isActive = tech.id === activeTech?.id;
                return (
                  <button
                    key={tech.id}
                    type="button"
                    role="tab"
                    id={`ext-tab-${tech.id}`}
                    aria-selected={isActive}
                    aria-controls={`ext-panel-${tech.id}`}
                    onClick={() => setActiveTechId(tech.id)}
                    className={`relative inline-flex items-center rounded-full px-4 py-2.5 text-left text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isActive
                        ? "text-[var(--text-on-contrast)]"
                        : "bg-[var(--bg-surface)]/80 text-[var(--text-ink)] hover:bg-[var(--bg-surface)]"
                    }`}
                  >
                    {isActive ? (
                      <m.span
                        layoutId="extensions-active-pill"
                        transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                        className="absolute inset-0 z-0 rounded-full bg-[var(--bg-contrast)]"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <span
                        className={`text-sm font-medium leading-[1.1] tracking-[-0.03em] transition-colors ${
                          isActive
                            ? "text-[var(--text-on-contrast)]/75"
                            : "text-[var(--accent)]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{tech.tabLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Technique Detail Card with AnimatePresence crossfade */}
            <AnimatePresence mode="wait">
              {activeTech ? (
                <m.div
                  key={activeTech.id}
                  role="tabpanel"
                  id={`ext-panel-${activeTech.id}`}
                  aria-labelledby={`ext-tab-${activeTech.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="mt-5 rounded-[22px] bg-[var(--bg-surface)]/65 p-7 sm:p-8"
                >
                  <h3 className="type-card-h3 text-[var(--text-ink)]">
                    {activeTech.title}
                  </h3>
                  <p className="mt-3 type-body text-[var(--text-muted)]">
                    {activeTech.description}
                  </p>
                </m.div>
              ) : null}
            </AnimatePresence>

            <div className="mt-8">
              <m.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                onClick={() =>
                  selectServiceAndScroll(extensionServiceTitle, "#booking")
                }
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--bg-contrast)] px-7 py-3.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>{extensions.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </m.button>
            </div>
          </div>

          {/* Right Layered Portrait Pair */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[460px] pb-8 pl-4 sm:pl-10">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-[var(--bg-surface)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.14)]">
                <Image
                  src={extensions.primaryImagePath}
                  alt={extensions.headline}
                  fill
                  sizes="(max-width: 1024px) 92vw, 460px"
                  className="object-cover object-center"
                />
              </div>

              <div
                ref={detailImgRef}
                className="absolute bottom-0 left-0 w-36 sm:w-44 lg:w-48 aspect-square overflow-hidden rounded-[18px] bg-[var(--bg-surface)] shadow-[0_18px_40px_-14px_rgba(29,24,21,0.18)] ring-4 ring-[var(--bg-primary)]"
              >
                <Image
                  src={extensions.detailImagePath}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 640px) 144px, 192px"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
