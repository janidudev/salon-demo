"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { InstagramIcon } from "@/components/Icons";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function BookingSection() {
  const { selectedService, setSelectedService } = useBooking();
  const { contact, brand, services } = clientConfig;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const serviceDropdownRef = useRef<HTMLDivElement>(null);

  const effectiveService = selectedService || services[0]?.title || "";
  const activeServiceObj = services.find((s) => s.title === effectiveService);
  const effectiveServiceLabel = activeServiceObj
    ? `${activeServiceObj.id} · ${activeServiceObj.title}`
    : effectiveService;

  useEffect(() => {
    if (!serviceMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setServiceMenuOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        serviceDropdownRef.current &&
        !serviceDropdownRef.current.contains(event.target as Node)
      ) {
        setServiceMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [serviceMenuOpen]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="booking"
      className="relative z-10 bg-[var(--bg-primary)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Contact Details & Instagram Preview Strip */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div>
              {contact.eyebrow ? (
                <p className="type-eyebrow text-[var(--accent)]">
                  {contact.eyebrow}
                </p>
              ) : null}

              <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
                {contact.headline}
              </h2>

              <p className="mt-4 type-body text-[var(--text-muted)]">
                {contact.note}
              </p>

              {/* Config-Only Studio Details */}
              <dl className="mt-8 space-y-5">
                <div>
                  <dt className="type-eyebrow text-[var(--text-muted)]">
                    Location
                  </dt>
                  <dd className="mt-1.5 text-[16px] leading-[1.7] font-normal text-[var(--text-ink)]">
                    {contact.address}
                  </dd>
                </div>

                <div>
                  <dt className="type-eyebrow text-[var(--text-muted)]">
                    Hours
                  </dt>
                  <dd className="mt-1.5 text-[16px] leading-[1.7] font-normal text-[var(--text-ink)]">
                    {contact.hours}
                  </dd>
                </div>

                {contact.phone ? (
                  <div>
                    <dt className="type-eyebrow text-[var(--text-muted)]">
                      Telephone
                    </dt>
                    <dd className="mt-1.5 text-[16px] leading-[1.7] font-normal text-[var(--text-ink)]">
                      {contact.phone}
                    </dd>
                  </div>
                ) : null}

                {contact.email ? (
                  <div>
                    <dt className="type-eyebrow text-[var(--text-muted)]">
                      Enquiries Email
                    </dt>
                    <dd className="mt-1.5 text-[16px] leading-[1.7] font-normal text-[var(--text-ink)]">
                      {contact.email}
                    </dd>
                  </div>
                ) : null}

                <div>
                  <dt className="type-eyebrow text-[var(--text-muted)]">
                    Instagram
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={brand.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[16px] leading-[1.7] font-medium tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      <InstagramIcon className="h-4 w-4" />
                      <span>{brand.instagramHandle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Instagram 3-Image Preview Strip */}
            {contact.instagramPreviewImages &&
            contact.instagramPreviewImages.length > 0 ? (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="type-eyebrow text-[var(--text-muted)]">
                    Recent Work Preview
                  </span>
                  <a
                    href={brand.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-medium tracking-[-0.01em] text-[var(--accent)] hover:underline"
                  >
                    {brand.instagramHandle}
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {contact.instagramPreviewImages.map((imgPath, idx) => (
                    <a
                      key={`${imgPath}-${idx}`}
                      href={brand.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View studio inspiration ${idx + 1} on Instagram`}
                      className="group relative aspect-[3/4] overflow-hidden rounded-[16px] bg-[var(--bg-surface)] shadow-sm"
                    >
                      <Image
                        src={imgPath}
                        alt=""
                        aria-hidden="true"
                        fill
                        sizes="(max-width: 640px) 30vw, 150px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Soft Editorial Enquiry Form Card */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <m.div
                  key="booking-confirmation"
                  role="status"
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                  className="rounded-[26px] bg-[var(--bg-surface)]/60 p-7 sm:p-10"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]">
                    <Check className="h-5 w-5" strokeWidth={1.75} />
                  </div>

                  <h3 className="mt-6 text-2xl sm:text-3xl font-medium leading-[1.12] tracking-[-0.045em] text-[var(--text-ink)]">
                    Enquiry Received — {effectiveService}
                  </h3>

                  <p className="mt-3 type-body text-[var(--text-muted)]">
                    Thank you, {fullName}.{" "}
                    {contact.bookingSystemNote ||
                      "Your appointment enquiry details have been prepared."}
                  </p>

                  <div className="mt-6 rounded-[16px] bg-[var(--bg-primary)]/75 p-4 text-[14px] leading-[1.65] font-normal text-[var(--text-muted)] space-y-1.5">
                    <p>
                      <strong className="font-medium text-[var(--text-ink)]">
                        Service:
                      </strong>{" "}
                      {effectiveService}
                    </p>
                    <p>
                      <strong className="font-medium text-[var(--text-ink)]">
                        Reply Email:
                      </strong>{" "}
                      {email}
                    </p>
                  </div>

                  <m.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    onClick={() => {
                      setSubmitted(false);
                      setNotes("");
                    }}
                    className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--bg-primary)] px-6 py-3 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-contrast)] hover:text-[var(--text-on-contrast)]"
                  >
                    Submit Another Enquiry
                  </m.button>
                </m.div>
              ) : (
                <m.form
                  key="booking-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  onSubmit={handleSubmit}
                  className="rounded-[26px] bg-[var(--bg-surface)]/60 p-7 sm:p-10 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block type-eyebrow text-[var(--text-muted)]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="booking-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="mt-2 h-[56px] w-full rounded-[14px] bg-[var(--bg-primary)] px-4 text-base text-[var(--text-ink)] border border-transparent placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)]/40 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block type-eyebrow text-[var(--text-muted)]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="booking-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.co.uk"
                        className="mt-2 h-[56px] w-full rounded-[14px] bg-[var(--bg-primary)] px-4 text-base text-[var(--text-ink)] border border-transparent placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)]/40 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block type-eyebrow text-[var(--text-muted)]"
                      >
                        Telephone (Optional)
                      </label>
                      <input
                        id="booking-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Preferred contact number"
                        className="mt-2 h-[56px] w-full rounded-[14px] bg-[var(--bg-primary)] px-4 text-base text-[var(--text-ink)] border border-transparent placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)]/40 focus:outline-none"
                      />
                    </div>

                    <div ref={serviceDropdownRef} className="relative">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          id="booking-service-label"
                          htmlFor="booking-service"
                          className="block type-eyebrow text-[var(--text-muted)]"
                        >
                          Desired Service
                        </label>
                        {selectedService ? (
                          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
                            Selected
                          </span>
                        ) : null}
                      </div>

                      <input
                        type="hidden"
                        name="service"
                        value={effectiveService}
                      />

                      <button
                        id="booking-service"
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={serviceMenuOpen}
                        aria-labelledby="booking-service-label booking-service"
                        onClick={() => setServiceMenuOpen((prev) => !prev)}
                        className="mt-2 flex h-[56px] w-full items-center justify-between gap-3 rounded-[14px] bg-[var(--bg-primary)] px-4 text-left text-base text-[var(--text-ink)] border border-transparent transition-colors hover:border-[var(--accent)]/25 focus:border-[var(--accent)]/40 focus:outline-none"
                      >
                        <span className="truncate">{effectiveServiceLabel}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                            serviceMenuOpen ? "rotate-180 text-[var(--accent)]" : ""
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>

                      <AnimatePresence>
                        {serviceMenuOpen ? (
                          <m.div
                            role="listbox"
                            aria-labelledby="booking-service-label"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                            className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 max-h-[280px] overflow-y-auto rounded-[18px] bg-[var(--bg-primary)] p-1.5 shadow-[0_24px_60px_-16px_rgba(29,24,21,0.18)] ring-1 ring-[var(--border-hairline)]"
                          >
                            {services.map((service) => {
                              const isSelected =
                                effectiveService === service.title;
                              return (
                                <button
                                  key={service.id}
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    setSelectedService(service.title);
                                    setServiceMenuOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-left text-[14px] transition-colors ${
                                    isSelected
                                      ? "bg-[var(--bg-surface)] font-medium text-[var(--text-ink)]"
                                      : "text-[var(--text-ink)]/85 hover:bg-[var(--bg-surface)]/65"
                                  }`}
                                >
                                  <span className="truncate">
                                    <span className="mr-2 font-medium text-[var(--accent)]">
                                      {service.id}
                                    </span>
                                    {service.title}
                                  </span>
                                  {isSelected ? (
                                    <Check
                                      className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                      strokeWidth={1.75}
                                    />
                                  ) : null}
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              role="option"
                              aria-selected={
                                effectiveService === "General Hair Enquiry"
                              }
                              onClick={() => {
                                setSelectedService("General Hair Enquiry");
                                setServiceMenuOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-left text-[14px] transition-colors ${
                                effectiveService === "General Hair Enquiry"
                                  ? "bg-[var(--bg-surface)] font-medium text-[var(--text-ink)]"
                                  : "text-[var(--text-ink)]/85 hover:bg-[var(--bg-surface)]/65"
                              }`}
                            >
                              <span>General Hair Enquiry</span>
                              {effectiveService === "General Hair Enquiry" ? (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                  strokeWidth={1.75}
                                />
                              ) : null}
                            </button>
                          </m.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block type-eyebrow text-[var(--text-muted)]"
                    >
                      Hair Goals, Preferred Days &amp; Notes
                    </label>
                    <textarea
                      id="booking-notes"
                      name="notes"
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your hair goals, recent colour history, extension wishes, or wedding date..."
                      className="mt-2 w-full resize-y rounded-[14px] bg-[var(--bg-primary)] p-4 text-base leading-[1.7] text-[var(--text-ink)] border border-transparent placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)]/40 focus:outline-none"
                    />
                  </div>

                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="max-w-sm text-[14px] leading-[1.65] font-normal text-[var(--text-muted)]">
                      {contact.bookingSystemNote}
                    </p>

                    <m.button
                      type="submit"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-[var(--bg-contrast)] px-8 py-4 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>Send Appointment Enquiry</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </m.button>
                  </div>
                </m.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
