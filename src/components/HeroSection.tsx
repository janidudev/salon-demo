"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const heroContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.72,
      ease: EDITORIAL_EASE,
    },
  },
};

function subscribeNoop() {
  return () => {};
}

function subscribeMobileBreakpoint(callback: () => void) {
  const mql = window.matchMedia("(max-width: 767px)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsMobileViewport(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getServerIsMobile(): boolean {
  return false;
}

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerReducedMotion(): boolean {
  return false;
}

function renderHeadlineWithAccent(headline: string, accentWord?: string) {
  if (!accentWord) return headline;
  const escaped = accentWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "i");
  const parts = headline.split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === accentWord.toLowerCase() ? (
      <span key={idx} className="font-normal text-[var(--accent)]">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function HeroSection() {
  const { scrollToHref, selectServiceAndScroll, preloaderDone } = useBooking();

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const isMobile = useSyncExternalStore(
    subscribeMobileBreakpoint,
    getIsMobileViewport,
    getServerIsMobile
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getIsReducedMotion,
    getServerReducedMotion
  );

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const copyOverlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pillarsGridRef = useRef<HTMLDivElement>(null);

  const lastProgressRef = useRef(0);
  const targetTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);

  const [videoFailed, setVideoFailed] = useState(false);

  const { hero, cta } = clientConfig;
  const activeVideoSrc = isClient
    ? isMobile
      ? hero.mobileVideoPath || hero.videoPath
      : hero.videoPath
    : undefined;
  const activePosterSrc =
    isClient && isMobile && hero.mobilePosterPath
      ? hero.mobilePosterPath
      : hero.posterPath;
  const showVideo =
    hero.mediaType === "video" &&
    Boolean(activeVideoSrc) &&
    !videoFailed &&
    !reducedMotion;

  // Initialize first frame immediately & preserve progress across desktop/mobile swaps
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeVideoSrc || !showVideo) return;

    const handleLoadedMetadata = () => {
      video.pause();
      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const clampedMax = Math.max(0, duration - 0.016);
        const initialTime = Math.min(
          clampedMax,
          Math.max(0.001, lastProgressRef.current * duration)
        );
        targetTimeRef.current = initialTime;
        smoothedTimeRef.current = initialTime;
        try {
          video.currentTime = initialTime;
        } catch {
          // Ignore seek before buffer ready
        }
      }
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("loadeddata", handleLoadedMetadata);

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("loadeddata", handleLoadedMetadata);
    };
  }, [activeVideoSrc, showVideo]);

  // Smooth rAF lerp scroll-scrubbing loop (forward + reverse) & UI fade choreography
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const tick = () => {
      const container = scrollTrackRef.current;
      const video = videoRef.current;

      if (container) {
        const rect = container.getBoundingClientRect();
        const scrollable = container.offsetHeight - window.innerHeight;
        const progress =
          scrollable > 0
            ? Math.min(1, Math.max(0, -rect.top / scrollable))
            : 0;

        lastProgressRef.current = progress;

        // Subtle progress bar at bottom edge of sticky viewport
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        // Smoothly fade hero copy between 6% and 42% scroll so full-bleed hair movement shines
        const copyFade = Math.min(1, Math.max(0, (progress - 0.05) / 0.36));
        if (copyOverlayRef.current) {
          const opacity = 1 - copyFade;
          copyOverlayRef.current.style.opacity = String(opacity);
          copyOverlayRef.current.style.transform = `translate3d(0, ${
            -copyFade * 36
          }px, 0)`;
          copyOverlayRef.current.style.pointerEvents =
            opacity < 0.08 ? "none" : "auto";
        }

        if (scrimRef.current) {
          scrimRef.current.style.opacity = String(1 - copyFade * 0.72);
        }

        if (scrollCueRef.current) {
          const cueFade = Math.min(1, progress / 0.16);
          scrollCueRef.current.style.opacity = String(1 - cueFade);
        }

        // Scrub full video duration smoothly with rAF lerp
        if (
          video &&
          showVideo &&
          Number.isFinite(video.duration) &&
          video.duration > 0
        ) {
          const maxSeekable = Math.max(0, video.duration - 0.016);
          const nextTarget = Math.min(maxSeekable, progress * video.duration);
          targetTimeRef.current = nextTarget;

          const diff = targetTimeRef.current - smoothedTimeRef.current;
          if (Math.abs(diff) < 0.002) {
            smoothedTimeRef.current = targetTimeRef.current;
          } else {
            smoothedTimeRef.current += diff * 0.14;
          }

          if (
            video.readyState >= 2 &&
            !video.seeking &&
            Math.abs(video.currentTime - smoothedTimeRef.current) > 0.018
          ) {
            try {
              video.currentTime = smoothedTimeRef.current;
            } catch {
              // Ignore transient seek guard errors
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const handleResize = () => {
      const container = scrollTrackRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const scrollable = container.offsetHeight - window.innerHeight;
      lastProgressRef.current =
        scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [reducedMotion, showVideo]);

  // GSAP ScrollTrigger staggered reveal for bottom craft pillars
  useEffect(() => {
    const grid = pillarsGridRef.current;
    if (!grid) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const pillars = grid.querySelectorAll("[data-hero-pillar]");
        if (pillars.length > 0) {
          gsap.fromTo(
            pillars,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: grid,
                start: "top 90%",
                once: true,
              },
            }
          );
        }
      });
    }, pillarsGridRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const entranceState = preloaderDone ? "visible" : "hidden";

  return (
    <section
      id="hero"
      className="relative z-10 bg-[var(--bg-primary)]"
    >
      {/* Tall Scroll Track Containing Full-Bleed Sticky Video Stage */}
      <div
        ref={scrollTrackRef}
        className={`relative w-full ${
          reducedMotion
            ? "h-[100dvh] min-h-[680px]"
            : "h-[330vh] md:h-[370vh]"
        }`}
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[var(--bg-surface)]">
          {/* Layer 0: Seamless First-Frame Poster Behind Video (zero flash on load/resize) */}
          <picture className="pointer-events-none absolute inset-0 z-0 block h-full w-full">
            {hero.mobilePosterPath ? (
              <source
                media="(max-width: 767px)"
                srcSet={hero.mobilePosterPath}
              />
            ) : null}
            <img
              src={hero.posterPath}
              alt={hero.mediaCaption || hero.headline}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
          </picture>

          {/* Layer 1: Scroll-Scrubbed Full-Bleed All-Intra Video */}
          {showVideo ? (
            <video
              ref={videoRef}
              key={activeVideoSrc}
              src={activeVideoSrc}
              poster={activePosterSrc}
              muted
              playsInline
              preload="auto"
              onError={() => setVideoFailed(true)}
              aria-label={hero.mediaCaption || hero.headline}
              className="relative z-[1] h-full w-full object-cover object-center"
            />
          ) : null}

          {/* Layer 2: Soft Editorial Alabaster Legibility Scrim */}
          <div
            ref={scrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
          >
            {/* Desktop left-to-right editorial fade */}
            <div
              className="hidden md:block h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, rgba(246, 242, 236, 0.93) 0%, rgba(246, 242, 236, 0.80) 34%, rgba(246, 242, 236, 0.28) 60%, rgba(246, 242, 236, 0.04) 100%)",
              }}
            />
            {/* Mobile balanced scrim */}
            <div
              className="block md:hidden h-full w-full"
              style={{
                background:
                  "linear-gradient(180deg, rgba(246, 242, 236, 0.88) 0%, rgba(246, 242, 236, 0.48) 46%, rgba(246, 242, 236, 0.88) 100%)",
              }}
            />
          </div>

          {/* Layer 3: Editorial Hero Typography & CTAs */}
          <div
            ref={copyOverlayRef}
            className="absolute inset-0 z-[3] flex items-center pt-[72px] lg:pt-[88px] will-change-transform"
          >
            <div className="atelier-container">
              <motion.div
                variants={heroContainerVariants}
                initial="hidden"
                animate={entranceState}
                className="max-w-2xl"
              >
                <motion.div
                  variants={heroItemVariants}
                  className="flex items-center gap-3 text-[var(--text-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-px w-6 bg-[var(--accent)]"
                  />
                  <span className="type-eyebrow">{hero.eyebrow}</span>
                </motion.div>

                <motion.h1
                  variants={heroItemVariants}
                  className="mt-5 type-hero-h1 text-[var(--text-ink)]"
                >
                  {renderHeadlineWithAccent(
                    hero.headline,
                    hero.headlineItalicWord
                  )}
                </motion.h1>

                <motion.p
                  variants={heroItemVariants}
                  className="mt-5 max-w-xl type-lead text-[var(--text-ink)]/85"
                >
                  {hero.subheadline}
                </motion.p>

                {/* Primary + Secondary CTAs */}
                <motion.div
                  variants={heroItemVariants}
                  className="mt-7 flex flex-wrap items-center gap-3.5"
                >
                  <motion.a
                    href={cta.primaryHref}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHref(cta.primaryHref);
                    }}
                    className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--bg-contrast)] px-7 py-3.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-on-contrast)] transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>{cta.primaryLabel}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </motion.a>

                  <motion.a
                    href={cta.secondaryHref}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHref(cta.secondaryHref);
                    }}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--bg-primary)]/90 px-6 py-3.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-ink)] backdrop-blur-sm transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>{cta.secondaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </motion.a>
                </motion.div>

                {/* Service Anchor Pills */}
                <motion.div variants={heroItemVariants} className="mt-8">
                  <p className="mb-2.5 type-eyebrow text-[var(--text-muted)]">
                    Core Specialties
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hero.servicePills.map((pill) => (
                      <motion.button
                        key={pill.label}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                        onClick={() =>
                          selectServiceAndScroll(
                            pill.serviceTitle || pill.label,
                            pill.href
                          )
                        }
                        className="rounded-full bg-[var(--bg-primary)]/85 px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[var(--text-ink)] backdrop-blur-sm transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        {pill.label}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* Subtle Scroll Cue */}
                {!reducedMotion ? (
                  <div ref={scrollCueRef} className="mt-7 inline-block">
                    <motion.a
                      href="#hero-pillars"
                      variants={heroItemVariants}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToHref("#hero-pillars");
                      }}
                      className="group inline-flex items-center gap-3 py-1 text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      <span
                        aria-hidden="true"
                        className="relative h-7 w-px overflow-hidden bg-[var(--accent)]/30"
                      >
                        <motion.span
                          animate={{ y: ["-100%", "220%"] }}
                          transition={{
                            duration: 2.1,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="absolute inset-x-0 top-0 h-1/2 w-full bg-[var(--accent)]"
                        />
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--accent)] transition-opacity group-hover:opacity-75">
                        {hero.scrollCueLabel || "Scroll to Explore"}
                      </span>
                    </motion.a>
                  </div>
                ) : null}
              </motion.div>
            </div>
          </div>

          {/* Layer 4: Minimalist Scroll Scrub Progress Hairline at Viewport Bottom */}
          {!reducedMotion ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-[3px] bg-[var(--text-ink)]/10"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[var(--accent)]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Hero Editorial Beauty Cards (Transitions cleanly after 100% video scrub) */}
      <div id="hero-pillars" className="atelier-container">
        <div
          ref={pillarsGridRef}
          className="py-12 lg:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5"
        >
          {hero.pillars.map((pillar) => (
            <div key={pillar.id} data-hero-pillar>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="h-full rounded-[20px] bg-[var(--bg-surface)]/65 p-6 transition-colors hover:bg-[var(--bg-surface)]"
              >
                <div className="flex items-baseline gap-3">
                  <span className="type-numeral text-[var(--accent)]">
                    {pillar.id}
                  </span>
                  <h2 className="text-lg font-medium leading-[1.14] tracking-[-0.045em] text-[var(--text-ink)]">
                    {pillar.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-[14px] leading-[1.65] font-normal text-[var(--text-muted)]">
                  {pillar.note}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
