"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

export function ExperienceSection() {
  const { experience } = clientConfig;
  const sectionRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const portraitMediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stepsEl = stepsRef.current;
    if (!section || !stepsEl) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = stepsEl.querySelectorAll("[data-exp-step]");
        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: stepsEl,
                start: "top 82%",
                once: true,
              },
            }
          );
        }

        const portraitMediaEl = portraitMediaRef.current;
        if (portraitMediaEl) {
          gsap.fromTo(
            portraitMediaEl,
            { scale: 1.07 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
                onToggle: ({ isActive }) => {
                  portraitMediaEl.style.willChange = isActive
                    ? "transform"
                    : "auto";
                },
              },
            }
          );
        }

        return () => {
          if (portraitMediaEl) {
            portraitMediaEl.style.willChange = "auto";
          }
        };
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-10 bg-[var(--bg-contrast)] py-20 lg:py-28 text-[var(--text-on-contrast)]"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Sequence Steps */}
          <div className="lg:col-span-7">
            <p className="type-eyebrow text-[var(--text-muted-on-contrast)]">
              {experience.eyebrow}
            </p>

            <h2 className="mt-4 max-w-2xl type-section-h2 text-[var(--text-on-contrast)]">
              {experience.headline}
            </h2>

            <p className="mt-5 max-w-xl type-body text-[var(--text-muted-on-contrast)]">
              {experience.intro}
            </p>

            <div ref={stepsRef} className="mt-10 space-y-3">
              {experience.steps.map((step) => (
                <div
                  key={step.id}
                  data-exp-step
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 rounded-[18px] bg-[var(--bg-contrast-surface)]/55 p-5 sm:p-6 transition-colors hover:bg-[var(--bg-contrast-surface)]"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-4">
                    <span className="type-numeral text-[var(--accent)] shrink-0">
                      {step.id}
                    </span>
                    <h3 className="type-card-h3 text-[var(--text-on-contrast)]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 type-body text-[var(--text-muted-on-contrast)]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Sticky Salon Interior Portrait */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 z-20">
              <div className="aspect-[3/4] w-full max-w-[440px] mx-auto lg:max-w-none overflow-hidden rounded-[24px] bg-[var(--bg-contrast-surface)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
                <div
                  ref={portraitMediaRef}
                  className="relative h-full w-full"
                >
                  <Image
                    src={experience.imagePath}
                    alt={experience.headline}
                    fill
                    sizes="(max-width: 1024px) 92vw, 460px"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
