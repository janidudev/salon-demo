"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { MobileDrawer } from "@/components/MobileDrawer";
import { PreviewWordmark } from "@/components/PreviewWordmark";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function Navbar() {
  const { scrollToHref, selectServiceAndScroll } = useBooking();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const openServicesMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setServicesOpen(true);
  };

  const scheduleCloseServicesMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setServicesOpen(false);
    }, 140);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setServicesOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 shadow-[0_1px_0_rgba(29,24,21,0.06)] backdrop-blur-md"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--bg-primary) 92%, transparent)",
        }}
        onMouseLeave={scheduleCloseServicesMenu}
      >
        <div className="atelier-container">
          <div className="flex h-[72px] lg:h-[88px] items-center justify-between gap-4">
            {/* Left: Brand Wordmark */}
            <a
              href="#hero"
              aria-label={clientConfig.brand.name}
              onClick={(e) => {
                e.preventDefault();
                setServicesOpen(false);
                scrollToHref("#hero");
              }}
              className="group flex items-center gap-3 py-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {clientConfig.brand.name.toUpperCase() === "PREVIEW" ? (
                <PreviewWordmark
                  tone="dark"
                  className="h-[19px] sm:h-[22px] w-auto"
                />
              ) : (
                <>
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--bg-surface)] px-2.5 text-sm font-medium tracking-[-0.03em] text-[var(--text-ink)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-contrast)]">
                    {clientConfig.brand.shortMonogram}
                  </span>
                  <span className="text-[1.125rem] sm:text-[1.25rem] font-medium leading-none tracking-[-0.03em] text-[var(--text-ink)]">
                    {clientConfig.brand.name}
                  </span>
                </>
              )}
            </a>

            {/* Centre: Desktop Nav Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-8"
            >
              {clientConfig.navigation.links.map((link) => {
                if (link.hasServiceDropdown) {
                  return (
                    <div
                      key={link.label}
                      className="relative"
                      onMouseEnter={openServicesMenu}
                    >
                      <button
                        type="button"
                        aria-expanded={servicesOpen}
                        aria-haspopup="true"
                        onClick={() => setServicesOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 py-2 text-[14px] font-medium lowercase tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                      >
                        <span>{link.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-300 ${
                            servicesOpen ? "rotate-180 text-[var(--accent)]" : ""
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    </div>
                  );
                }

                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setServicesOpen(false);
                      scrollToHref(link.href);
                    }}
                    className="py-2 text-[14px] font-medium lowercase tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Right: Refined Luxury Pill CTA + Mobile Menu Toggle */}
            <div className="flex items-center gap-3">
              <motion.a
                href={clientConfig.cta.primaryHref}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                onClick={(e) => {
                  e.preventDefault();
                  setServicesOpen(false);
                  scrollToHref(clientConfig.cta.primaryHref);
                }}
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[var(--bg-contrast)] px-5 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>{clientConfig.cta.primaryLabel}</span>
              </motion.a>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)]/80 text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Desktop Services Dropdown */}
        <AnimatePresence>
          {servicesOpen ? (
            <motion.div
              key="services-dropdown"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
              onMouseEnter={openServicesMenu}
              onMouseLeave={scheduleCloseServicesMenu}
              className="hidden lg:block bg-[var(--bg-primary)] shadow-[0_24px_48px_-16px_rgba(29,24,21,0.12)]"
            >
              <div className="atelier-container">
                <div className="py-7">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="type-eyebrow text-[var(--text-muted)]">
                      Core Services Menu
                    </span>
                    <a
                      href="#services"
                      onClick={(e) => {
                        e.preventDefault();
                        setServicesOpen(false);
                        scrollToHref("#services");
                      }}
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--accent)] transition-opacity hover:opacity-75"
                    >
                      <span>Explore All Services</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  </div>

                  <div className="grid grid-cols-3 gap-3.5">
                    {clientConfig.services.map((service) => (
                      <motion.button
                        key={service.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        onClick={() => {
                          setServicesOpen(false);
                          selectServiceAndScroll(
                            service.title,
                            "#services-menu"
                          );
                        }}
                        className="group flex flex-col justify-between rounded-[16px] bg-[var(--bg-surface)]/55 p-5 text-left transition-colors hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-base font-medium leading-[1.1] tracking-[-0.03em] text-[var(--accent)]">
                            {service.id}
                          </span>
                          <ArrowRight
                            className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[var(--accent)]"
                            strokeWidth={1.5}
                          />
                        </div>
                        <div className="mt-4">
                          <p className="text-xl font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                            {service.title}
                          </p>
                          <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.6] font-normal text-[var(--text-muted)]">
                            {service.summary}
                          </p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <MobileDrawer isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
