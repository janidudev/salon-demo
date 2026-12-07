"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { BeforeAfterCompare } from "@/components/BeforeAfterCompare";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

function subscribeNoop() {
  return () => {};
}

export function GallerySection() {
  const { gallery } = clientConfig;
  const { lockScroll, unlockScroll } = useBooking();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(gallery.items.map((item) => item.category))
    );
    return ["All", ...unique];
  }, [gallery.items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return gallery.items;
    return gallery.items.filter((item) => item.category === selectedCategory);
  }, [gallery.items, selectedCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    lockScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
    };
  }, [filteredItems.length, lightboxIndex, lockScroll, unlockScroll]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <>
      <section
        id="gallery"
        className="relative z-10 bg-[var(--bg-primary)] py-20 lg:py-28"
      >
      <div className="atelier-container">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 lg:pb-12">
          <div>
            <p className="type-eyebrow text-[var(--accent)]">
              {gallery.eyebrow}
            </p>
            <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
              {gallery.headline}
            </h2>
          </div>
          <p className="max-w-lg type-body text-[var(--text-muted)]">
            {gallery.intro}
          </p>
        </div>

        {/* Interactive Before / After Comparison Study */}
        <BeforeAfterCompare />

        {/* Category Filter Pills with sliding layoutId */}
        <div className="mt-14 lg:mt-16 mb-10 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter lookbook transformations by category"
            className="flex flex-wrap gap-2.5"
          >
            {categories.map((cat) => {
              const isSelected = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isSelected
                      ? "text-[var(--text-on-contrast)]"
                      : "bg-[var(--bg-surface)]/80 text-[var(--text-ink)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)]"
                  }`}
                >
                  {isSelected ? (
                    <m.span
                      layoutId="gallery-active-filter"
                      transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 z-0 rounded-full bg-[var(--bg-contrast)]"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[13px] font-normal text-[var(--text-muted)]">
            Showing{" "}
            <span className="text-[15px] font-medium tracking-[-0.03em] text-[var(--text-ink)]">
              {String(filteredItems.length).padStart(2, "0")}
            </span>{" "}
            studies
          </span>
        </div>

        {/* Staggered 3-Column Lookbook Collage with Framer layout transitions */}
        <m.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-9 lg:pb-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <m.article
                key={`${item.title}-${item.imagePath}`}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                className="group"
              >
                <div className={idx % 3 === 1 ? "lg:translate-y-8" : ""}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[var(--bg-surface)] shadow-[0_18px_45px_-20px_rgba(29,24,21,0.14)]">
                      <Image
                        src={item.imagePath}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 420px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="mt-4 flex items-baseline justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[14px] leading-[1.55] font-normal text-[var(--text-muted)]">
                          {item.location}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
                        {item.category}
                      </span>
                    </div>
                  </button>
                </div>
              </m.article>
            ))}
          </AnimatePresence>
        </m.div>
      </div>
      </section>

      {/* Z-50 Accessible Lightbox Modal rendered via Portal above Navbar */}
      {isClient
        ? createPortal(
            <AnimatePresence>
              {activeLightboxItem && lightboxIndex !== null ? (
          <m.div
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-md"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--bg-contrast) 88%, transparent)",
            }}
          >
            <m.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] bg-[var(--bg-contrast)] text-[var(--text-on-contrast)] shadow-2xl"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="flex items-baseline gap-3">
                  <span className="type-numeral text-[var(--accent)]">
                    {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                    {String(filteredItems.length).padStart(2, "0")}
                  </span>
                  <span className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted-on-contrast)]">
                    {activeLightboxItem.category}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lookbook viewer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-contrast-surface)] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Image Display */}
              <div className="flex-1 overflow-hidden bg-black/20 flex items-center justify-center p-4 sm:p-6">
                <AnimatePresence mode="wait">
                  <m.div
                    key={activeLightboxItem.imagePath}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="flex items-center justify-center"
                  >
                    <Image
                      src={activeLightboxItem.imagePath}
                      alt={activeLightboxItem.title}
                      width={1000}
                      height={1333}
                      sizes="90vw"
                      className="max-h-[64dvh] w-auto rounded-[16px] object-contain"
                    />
                  </m.div>
                </AnimatePresence>
              </div>

              {/* Bottom Caption + Prev / Next */}
              <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
                <div>
                  <p className="text-2xl font-medium leading-[1.12] tracking-[-0.045em] text-[var(--text-on-contrast)]">
                    {activeLightboxItem.title}
                  </p>
                  <p className="mt-1 text-sm leading-[1.6] text-[var(--text-muted-on-contrast)]">
                    {activeLightboxItem.location}
                  </p>
                </div>

                {filteredItems.length > 1 ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredItems.length) %
                            filteredItems.length
                        )
                      }
                      aria-label="Previous lookbook photo"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-contrast-surface)] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)]"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex + 1) % filteredItems.length
                        )
                      }
                      aria-label="Next lookbook photo"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-contrast-surface)] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)]"
                    >
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                ) : null}
              </div>
              </m.div>
            </m.div>
          ) : null}
        </AnimatePresence>,
            document.body
          )
        : null}
    </>
  );
}
