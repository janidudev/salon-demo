"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function SignatureServicesSection() {
  const { selectedService, selectServiceAndScroll } = useBooking();
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const [localToggle, setLocalToggle] = useState<{
    serviceId: string | null;
    syncedFrom: string;
  }>({
    serviceId: clientConfig.services[0]?.id ?? null,
    syncedFrom: "",
  });
  const sectionRef = useRef<HTMLElement>(null);
  const tiltedCardRef = useRef<HTMLDivElement>(null);

  const matchedExternalId = useMemo(() => {
    if (!selectedService) return null;
    return (
      clientConfig.services.find(
        (s) => s.title.toLowerCase() === selectedService.toLowerCase()
      )?.id ?? null
    );
  }, [selectedService]);

  const openServiceId =
    selectedService &&
    selectedService !== localToggle.syncedFrom &&
    matchedExternalId
      ? matchedExternalId
      : localToggle.serviceId;

  useEffect(() => {
    const section = sectionRef.current;
    const card = tiltedCardRef.current;
    if (!section || !card) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
        () => {
          gsap.fromTo(
            card,
            { rotate: -5, y: 20 },
            {
              rotate: -1.5,
              y: -18,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 80%",
                end: "center center",
                scrub: 0.7,
                onToggle: ({ isActive }) => {
                  card.style.willChange = isActive ? "transform" : "auto";
                },
              },
            }
          );

          return () => {
            card.style.willChange = "auto";
          };
        }
      );
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const { signatureCategories, services } = clientConfig;
  const serviceCount = String(services.length).padStart(2, "0");

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-primary)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        {/* Header Bar */}
        <div className="pb-12 lg:pb-16">
          <p className="type-eyebrow text-[var(--accent)]">
            02 / Our Signature Services
          </p>
          <h2 className="mt-4 max-w-3xl type-section-h2 text-[var(--text-ink)]">
            Three Pillars of Craft, Tailored to Your Hair
          </h2>
        </div>

        {/* Part A: Interactive Tilted Crossfade Category Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Tilted Crossfade Portrait */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div
              ref={tiltedCardRef}
              className="relative w-full max-w-[360px] aspect-[3/4] rotate-[-3deg] lg:rotate-0 overflow-hidden rounded-[24px] bg-[var(--bg-surface)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.16)]"
            >
              {signatureCategories.map((category, idx) => (
                <Image
                  key={category.id}
                  src={category.imagePath}
                  alt={category.title}
                  fill
                  sizes="(max-width: 1024px) 90vw, 360px"
                  className={`object-cover object-center transition-opacity duration-500 ${
                    idx === activeCatIndex ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[var(--text-on-contrast)]">
                <span className="text-base font-medium leading-[1.1] tracking-[-0.03em]">
                  {signatureCategories[activeCatIndex]?.id}
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.14em]">
                  {signatureCategories[activeCatIndex]?.title}
                </span>
              </div>
            </div>
          </div>

          {/* Right Oversized Category Rows */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="divide-y divide-[var(--text-ink)]/8">
              {signatureCategories.map((category, index) => {
                const isActive = index === activeCatIndex;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveCatIndex(index)}
                    onFocus={() => setActiveCatIndex(index)}
                    onClick={() => setActiveCatIndex(index)}
                    className="group block w-full py-7 sm:py-9 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span
                          className={`type-numeral transition-colors ${
                            isActive
                              ? "text-[var(--accent)]"
                              : "text-[var(--text-muted)]"
                          }`}
                        >
                          {category.id}
                        </span>
                        <div>
                          <h3
                            className={`type-oversized-link transition-colors ${
                              isActive
                                ? "text-[var(--accent)]"
                                : "text-[var(--text-ink)]/85"
                            } group-hover:text-[var(--accent)]`}
                          >
                            {category.title}
                          </h3>
                          <p className="mt-2 max-w-lg text-[16px] leading-[1.7] font-normal text-[var(--text-muted)]">
                            {category.subtitle}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        className={`mt-2 h-6 w-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5 ${
                          isActive
                            ? "translate-x-1.5 text-[var(--accent)]"
                            : "text-[var(--text-muted)]"
                        }`}
                        strokeWidth={1.35}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Part B: Complete 6-Service Interactive Menu */}
        <div id="services-menu" className="mt-20 lg:mt-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="type-eyebrow text-[var(--text-muted)]">
                Complete Studio Menu
              </p>
              <h3 className="mt-2 text-3xl sm:text-4xl font-medium leading-[1.1] tracking-[-0.045em] text-[var(--text-ink)]">
                Individual Services &amp; Consultations{" "}
                <span className="font-medium tracking-[-0.03em] text-[var(--accent)]">
                  ({serviceCount})
                </span>
              </h3>
            </div>
            <p className="max-w-md text-[14px] leading-[1.65] font-normal text-[var(--text-muted)]">
              Select any service below to read our approach or pre-fill your
              appointment enquiry.
            </p>
          </div>

          <div className="space-y-2">
            {services.map((service) => {
              const isOpen = openServiceId === service.id;
              const panelId = `service-panel-${service.id}`;

              return (
                <div
                  key={service.id}
                  className="border-b border-[var(--text-ink)]/8 pb-2 last:border-b-0"
                >
                  <div
                    className={`rounded-[16px] px-4 transition-colors hover:bg-[var(--bg-surface)]/45 ${
                      isOpen ? "bg-[var(--bg-surface)]/35" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setLocalToggle({
                          serviceId: isOpen ? null : service.id,
                          syncedFrom: selectedService,
                        })
                      }
                      className="flex w-full items-center justify-between gap-4 py-6 text-left transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)]"
                    >
                      <div className="flex flex-wrap items-baseline gap-3 sm:gap-6">
                        <span className="type-numeral text-[var(--accent)]">
                          {service.id}
                        </span>
                        <span className="text-2xl sm:text-[1.75rem] font-medium leading-[1.12] tracking-[-0.045em] text-[var(--text-ink)]">
                          {service.title}
                        </span>
                        {service.category ? (
                          <span className="hidden md:inline-block rounded-full bg-[var(--bg-surface)]/80 px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                            {service.category}
                          </span>
                        ) : null}
                      </div>

                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)]/85 text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]">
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
                          transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pb-8 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
                            <div className="lg:col-span-3">
                              <div className="relative aspect-[3/4] w-full max-w-[220px] overflow-hidden rounded-[16px] bg-[var(--bg-surface)] shadow-[0_14px_34px_-14px_rgba(29,24,21,0.14)]">
                                <Image
                                  src={service.imagePath}
                                  alt={service.title}
                                  fill
                                  sizes="220px"
                                  className="object-cover object-center"
                                />
                              </div>
                            </div>

                            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                              <div>
                                <p className="type-eyebrow text-[var(--accent)]">
                                  Approach
                                </p>
                                <p className="mt-2.5 type-body text-[var(--text-ink)]/90">
                                  {service.summary}
                                </p>
                              </div>

                              <div className="flex flex-col justify-between gap-6">
                                {service.idealFor ? (
                                  <div>
                                    <p className="type-eyebrow text-[var(--text-muted)]">
                                      Ideal For
                                    </p>
                                    <p className="mt-2.5 type-body text-[var(--text-muted)]">
                                      {service.idealFor}
                                    </p>
                                  </div>
                                ) : null}

                                <div>
                                  <m.button
                                    type="button"
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{
                                      duration: 0.2,
                                      ease: EDITORIAL_EASE,
                                    }}
                                    onClick={() =>
                                      selectServiceAndScroll(
                                        service.title,
                                        "#booking"
                                      )
                                    }
                                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--bg-contrast)] px-6 py-3 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                  >
                                    <span>Enquire About This Service</span>
                                    <ArrowRight
                                      className="h-4 w-4"
                                      strokeWidth={1.5}
                                    />
                                  </m.button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </m.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
