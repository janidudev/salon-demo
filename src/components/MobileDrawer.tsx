"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { InstagramIcon } from "@/components/Icons";
import { PreviewWordmark } from "@/components/PreviewWordmark";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const { lockScroll, unlockScroll, scrollToHref, selectServiceAndScroll } =
    useBooking();
  const [servicesExpanded, setServicesExpanded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    lockScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
    };
  }, [isOpen, lockScroll, onClose, unlockScroll]);

  const serviceCount = String(clientConfig.services.length).padStart(2, "0");

  const handleNavClick = (href: string) => {
    onClose();
    window.setTimeout(() => {
      scrollToHref(href);
    }, 80);
  };

  const handleServiceSelect = (serviceTitle: string) => {
    onClose();
    window.setTimeout(() => {
      selectServiceAndScroll(serviceTitle, "#services-menu");
    }, 80);
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-y-auto bg-[var(--bg-primary)] text-[var(--text-ink)]"
        >
          {/* Top Drawer Bar */}
          <div className="flex h-[72px] shrink-0 items-center justify-between px-5 shadow-[0_1px_0_rgba(29,24,21,0.06)] sm:px-8">
            <a
              href="#hero"
              aria-label={clientConfig.brand.name}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("#hero");
              }}
              className="flex items-center gap-3 py-1"
            >
              {clientConfig.brand.name.toUpperCase() === "PREVIEW" ? (
                <PreviewWordmark tone="dark" className="h-[19px] w-auto" />
              ) : (
                <>
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--bg-surface)] px-2.5 text-sm font-medium tracking-[-0.03em]">
                    {clientConfig.brand.shortMonogram}
                  </span>
                  <span className="text-[1.125rem] sm:text-[1.25rem] font-medium leading-none tracking-[-0.03em]">
                    {clientConfig.brand.name}
                  </span>
                </>
              )}
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Primary Links */}
          <nav
            aria-label="Primary mobile navigation"
            className="flex-1 px-5 py-6 sm:px-8"
          >
            <ul className="space-y-1">
              {clientConfig.navigation.links.map((link) => {
                if (link.hasServiceDropdown) {
                  return (
                    <li key={link.label} className="py-2">
                      <button
                        type="button"
                        aria-expanded={servicesExpanded}
                        onClick={() => setServicesExpanded((prev) => !prev)}
                        className="flex w-full items-center justify-between py-1.5 text-left text-[28px] font-medium leading-[1.12] lowercase tracking-[-0.045em] text-[var(--text-ink)]"
                      >
                        <span>
                          {link.label}{" "}
                          <span className="ml-1 text-lg font-medium tracking-[-0.03em] text-[var(--accent)]">
                            ({serviceCount})
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 text-[var(--text-muted)] transition-transform duration-300 ${
                            servicesExpanded ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {servicesExpanded ? (
                          <motion.div
                            key="mobile-services-accordion"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.28,
                              ease: EDITORIAL_EASE,
                            }}
                            className="overflow-hidden"
                          >
                            <ul className="mt-3 space-y-1.5 rounded-[16px] bg-[var(--bg-surface)]/55 p-3">
                              {clientConfig.services.map((service) => (
                                <li key={service.id}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleServiceSelect(service.title)
                                    }
                                    className="flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-[15px] font-normal text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--text-ink)]"
                                  >
                                    <span>
                                      <span className="mr-2 font-medium tracking-[-0.03em] text-[var(--accent)]">
                                        {service.id}
                                      </span>
                                      {service.title}
                                    </span>
                                    <ArrowRight
                                      className="h-3.5 w-3.5 shrink-0"
                                      strokeWidth={1.5}
                                    />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={link.label} className="py-2">
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.href);
                      }}
                      className="flex items-center justify-between py-1.5 text-[28px] font-medium leading-[1.12] lowercase tracking-[-0.045em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--text-muted)]"
                        strokeWidth={1.5}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom Anchored Info & CTA */}
          <div className="shrink-0 bg-[var(--bg-surface)] px-5 py-6 sm:px-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <a
                href={clientConfig.brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)]"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>{clientConfig.brand.instagramHandle}</span>
              </a>
              <span className="type-eyebrow text-[var(--text-muted)]">
                {clientConfig.brand.city}
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleNavClick(clientConfig.cta.primaryHref)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--bg-contrast)] px-6 py-4 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)]"
            >
              <span>{clientConfig.cta.primaryLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </motion.button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
