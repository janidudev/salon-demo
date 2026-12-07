"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const ethosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
        () => {
          const portraitEl = portraitRef.current;
          const detailEl = detailRef.current;

          if (portraitEl) {
            gsap.fromTo(
              portraitEl,
              { y: -14 },
              {
                y: 18,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                  onToggle: ({ isActive }) => {
                    portraitEl.style.willChange = isActive ? "transform" : "auto";
                  },
                },
              }
            );
          }

          if (detailEl) {
            gsap.fromTo(
              detailEl,
              { y: 34 },
              {
                y: -38,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                  onToggle: ({ isActive }) => {
                    detailEl.style.willChange = isActive ? "transform" : "auto";
                  },
                },
              }
            );
          }

          return () => {
            if (portraitEl) portraitEl.style.willChange = "auto";
            if (detailEl) detailEl.style.willChange = "auto";
          };
        }
      );

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (ethosRef.current) {
          const ethosCards =
            ethosRef.current.querySelectorAll("[data-about-ethos]");
          if (ethosCards.length > 0) {
            gsap.fromTo(
              ethosCards,
              { y: 20, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.68,
                stagger: 0.1,
                ease: "power2.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: ethosRef.current,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          }
        }
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const { about } = clientConfig;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-surface)] py-20 lg:py-28"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Portrait + Opposing Parallax Detail Frame */}
          <div className="lg:col-span-5">
            <div className="relative pb-8 sm:pb-10 pr-4 sm:pr-8">
              <div
                ref={portraitRef}
                className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-[var(--bg-primary)] shadow-[0_24px_60px_-20px_rgba(29,24,21,0.14)]"
              >
                <Image
                  src={about.imagePath}
                  alt={about.headline}
                  fill
                  sizes="(max-width: 1024px) 92vw, 480px"
                  className="object-cover object-center"
                />
              </div>

              {about.detailImagePath ? (
                <div
                  ref={detailRef}
                  className="absolute bottom-0 right-0 w-36 sm:w-44 lg:w-48 aspect-square overflow-hidden rounded-[18px] bg-[var(--bg-primary)] shadow-[0_18px_40px_-14px_rgba(29,24,21,0.18)] ring-4 ring-[var(--bg-surface)]"
                >
                  <Image
                    src={about.detailImagePath}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="(max-width: 640px) 144px, 192px"
                    className="object-cover object-center"
                  />
                </div>
              ) : null}
            </div>
          </div>

          {/* Right Editorial Narrative */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {about.eyebrow ? (
              <p className="type-eyebrow text-[var(--accent)]">
                {about.eyebrow}
              </p>
            ) : null}

            <h2 className="mt-4 type-section-h2 text-[var(--text-ink)]">
              {about.headline}
            </h2>

            <div className="mt-6 space-y-4 max-w-2xl">
              <p className="type-body text-[var(--text-ink)]/90">
                {about.body}
              </p>
              {about.secondaryBody ? (
                <p className="type-body text-[var(--text-muted)]">
                  {about.secondaryBody}
                </p>
              ) : null}
            </div>

            {/* Studio Ethos Editorial Highlights (01-03) */}
            <div ref={ethosRef} className="mt-10 space-y-3.5">
              {about.highlights.map((highlight, idx) => (
                <div
                  key={idx}
                  data-about-ethos
                  className="flex items-baseline gap-4 rounded-[16px] bg-[var(--bg-primary)]/60 px-5 py-4"
                >
                  <span className="type-numeral text-[var(--accent)] shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[16px] leading-[1.7] font-normal text-[var(--text-ink)]">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
