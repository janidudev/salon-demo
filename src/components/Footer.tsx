"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { InstagramIcon } from "@/components/Icons";
import { PreviewWordmark } from "@/components/PreviewWordmark";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function Footer() {
  const {
    scrollToHref,
    selectServiceAndScroll,
    lockScroll,
    unlockScroll,
  } = useBooking();
  const [policyOpen, setPolicyOpen] = useState(false);

  const { brand, navigation, services, contact, footer, cta } = clientConfig;

  useEffect(() => {
    if (!policyOpen) return;
    lockScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPolicyOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
    };
  }, [lockScroll, policyOpen, unlockScroll]);

  return (
    <>
      <footer className="relative z-10 bg-[var(--bg-contrast)] text-[var(--text-on-contrast)]">
        <div className="atelier-container">
          {/* Top Closing CTA Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-16 pb-12 lg:pt-24 lg:pb-16">
            <div>
              <p className="type-eyebrow text-[var(--text-muted-on-contrast)]">
                {brand.name} · {brand.city}
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl sm:text-5xl font-medium leading-[1.08] tracking-[-0.045em] text-[var(--text-on-contrast)]">
                {footer.headline}
              </h2>
            </div>

            <motion.a
              href={cta.primaryHref}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              onClick={(e) => {
                e.preventDefault();
                scrollToHref(cta.primaryHref);
              }}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2.5 self-start lg:self-auto rounded-full bg-[var(--accent)] px-8 py-4 text-[14px] font-semibold tracking-[-0.01em] text-[var(--accent-contrast)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>{footer.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </motion.a>
          </div>

          {/* 4-Column Airy Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 lg:pb-16">
            {/* Col 1: Brand Summary */}
            <div>
              <div className="flex items-center gap-3">
                {brand.name.toUpperCase() === "PREVIEW" ? (
                  <PreviewWordmark tone="light" className="h-[22px] w-auto" />
                ) : (
                  <>
                    <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--bg-contrast-surface)] px-2.5 text-sm font-medium tracking-[-0.03em]">
                      {brand.shortMonogram}
                    </span>
                    <span className="text-[1.125rem] sm:text-[1.25rem] font-medium leading-none tracking-[-0.03em]">
                      {brand.name}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-4 text-[15px] leading-[1.7] font-normal text-[var(--text-muted-on-contrast)]">
                {brand.tagline}
              </p>
              <p className="mt-4 type-eyebrow text-[var(--text-muted-on-contrast)]/80">
                {brand.market}
              </p>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <p className="type-eyebrow text-[var(--text-muted-on-contrast)]">
                Studio Directory
              </p>
              <ul className="mt-5 space-y-3">
                {navigation.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToHref(link.href);
                      }}
                      className="text-[16px] font-medium lowercase leading-[1.4] tracking-[-0.01em] text-[var(--text-on-contrast)]/90 transition-colors hover:text-[var(--accent)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Services */}
            <div>
              <p className="type-eyebrow text-[var(--text-muted-on-contrast)]">
                Core Services
              </p>
              <ul className="mt-5 space-y-2.5">
                {services.map((service) => (
                  <li key={service.id}>
                    <button
                      type="button"
                      onClick={() =>
                        selectServiceAndScroll(service.title, "#booking")
                      }
                      className="text-left text-[15px] leading-[1.65] font-normal text-[var(--text-on-contrast)]/85 transition-colors hover:text-[var(--accent)]"
                    >
                      <span className="mr-2 font-medium tracking-[-0.03em] text-[var(--accent)]">
                        {service.id}
                      </span>
                      {service.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Contact & Social */}
            <div>
              <p className="type-eyebrow text-[var(--text-muted-on-contrast)]">
                Appointments &amp; Social
              </p>
              <div className="mt-5 space-y-3 text-[15px] leading-[1.65] font-normal text-[var(--text-muted-on-contrast)]">
                <p>{contact.address}</p>
                <p>{contact.hours}</p>
                {contact.email ? <p>{contact.email}</p> : null}
              </div>

              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--bg-contrast-surface)] px-4 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                <span>{brand.instagramHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="border-t border-[var(--border-hairline-dark)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-7 text-xs text-[var(--text-muted-on-contrast)]">
            <p>{footer.legalNote}</p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setPolicyOpen(true)}
                className="underline underline-offset-4 transition-colors hover:text-[var(--text-on-contrast)]"
              >
                Consultation &amp; Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <span>{footer.templateCredit}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Z-50 Consultation & Privacy Policy Modal with AnimatePresence */}
      <AnimatePresence>
        {policyOpen ? (
          <motion.div
            key="policy-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setPolicyOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-md"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--bg-contrast) 85%, transparent)",
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-[24px] bg-[var(--bg-primary)] p-6 sm:p-8 text-[var(--text-ink)] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4">
                <div>
                  <p className="type-eyebrow text-[var(--accent)]">
                    {brand.name}
                  </p>
                  <h3
                    id="policy-modal-title"
                    className="mt-1 text-2xl sm:text-3xl font-medium leading-[1.12] tracking-[-0.045em] text-[var(--text-ink)]"
                  >
                    Consultation &amp; Privacy Notice
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setPolicyOpen(false)}
                  aria-label="Close policy dialog"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-3 space-y-4 text-[16px] leading-[1.7] font-normal text-[var(--text-muted)]">
                <div>
                  <h4 className="text-[18px] font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                    Personalised Consultations &amp; Colour Patch Testing
                  </h4>
                  <p className="mt-1">
                    New colour guests or clients returning after a break between
                    colour applications require an in-salon skin sensitivity
                    patch test prior to appointment confirmation in line with
                    standard UK salon safety guidance.
                  </p>
                </div>

                <div>
                  <h4 className="text-[18px] font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                    Enquiry &amp; Data Handling
                  </h4>
                  <p className="mt-1">
                    Contact information shared through the enquiry form is used
                    solely to coordinate your requested hair consultation, patch
                    test, or bridal booking with {brand.name}
                    {contact.email ? ` (${contact.email})` : ""}.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex justify-end pt-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setPolicyOpen(false)}
                  className="rounded-full bg-[var(--bg-contrast)] px-6 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)]"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
