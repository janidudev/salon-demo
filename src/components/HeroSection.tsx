"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { m } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { clientConfig } from "@/lib/config";
import { getGsap } from "@/lib/gsap";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
const MAX_CONCURRENT_FRAMES = 4;

type DecodedFrame =
  | { kind: "bitmap"; data: ImageBitmap; width: number; height: number }
  | { kind: "img"; data: HTMLImageElement; width: number; height: number };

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

function formatFrameUrl(
  basePath: string,
  indexZeroBased: number,
  extension: string
): string {
  const num = String(indexZeroBased + 1).padStart(3, "0");
  return `${basePath}${num}.${extension}`;
}

function drawCoverFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  frame: DecodedFrame
) {
  if (canvasWidth <= 0 || canvasHeight <= 0 || frame.width <= 0 || frame.height <= 0) {
    return;
  }
  const canvasRatio = canvasWidth / canvasHeight;
  const frameRatio = frame.width / frame.height;

  let drawW = canvasWidth;
  let drawH = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (frameRatio > canvasRatio) {
    drawH = canvasHeight;
    drawW = canvasHeight * frameRatio;
    offsetX = (canvasWidth - drawW) * 0.5;
  } else {
    drawW = canvasWidth;
    drawH = canvasWidth / frameRatio;
    offsetY = (canvasHeight - drawH) * 0.5;
  }

  ctx.drawImage(frame.data, offsetX, offsetY, drawW, drawH);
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyOverlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pillarsGridRef = useRef<HTMLDivElement>(null);

  const [heroInView, setHeroInView] = useState(true);
  const [cueActive, setCueActive] = useState(true);

  // Cached scroll geometry (updated only on ResizeObserver/resize — zero reflow inside scroll/rAF)
  const trackTopRef = useRef(0);
  const scrollableRef = useRef(1);
  const lastProgressRef = useRef(0);
  const targetFrameRef = useRef(0);
  const smoothedFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const forceRedrawRef = useRef(false);

  const { hero, cta } = clientConfig;
  const sequence = hero.frameSequence;
  const frameCount = sequence?.frameCount ?? 0;
  const activeBasePath =
    isClient && sequence
      ? isMobile
        ? sequence.mobileBasePath
        : sequence.desktopBasePath
      : undefined;
  const frameExtension = sequence?.extension || "webp";
  const canScrubCanvas =
    isClient &&
    hero.mediaType === "video" &&
    Boolean(activeBasePath) &&
    frameCount > 1 &&
    !reducedMotion;

  // Observe whether Hero track is near viewport so off-screen animation loops pause completely
  useEffect(() => {
    const track = scrollTrackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setHeroInView(entry.isIntersecting);
        }
      },
      { rootMargin: "150px 0px" }
    );

    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // Progressive Priority WebP Frame Loader + LRU Memory Cache + On-Demand Canvas Scrub Engine
  useEffect(() => {
    if (!canScrubCanvas || !activeBasePath || !preloaderDone) {
      return;
    }

    const canvas = canvasRef.current;
    const container = scrollTrackRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let disposed = false;
    const maxCacheSize = isMobile ? 72 : Math.min(frameCount, 144);
    const cache = new Map<number, DecodedFrame>();
    const inFlight = new Set<number>();
    const failed = new Set<number>();
    const abortControllers = new Map<number, AbortController>();

    let rafId = 0;
    let activeFetches = 0;
    let canvasW = 0;
    let canvasH = 0;

    const measureTrackAndResizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      trackTopRef.current = rect.top + window.scrollY;
      scrollableRef.current = Math.max(
        1,
        container.offsetHeight - window.innerHeight
      );

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.round(window.innerWidth * dpr);
      const nextH = Math.round(window.innerHeight * dpr);

      if (nextW > 0 && nextH > 0 && (nextW !== canvasW || nextH !== canvasH)) {
        canvasW = nextW;
        canvasH = nextH;
        canvas.width = nextW;
        canvas.height = nextH;
        forceRedrawRef.current = true;
      }
    };

    const evictIfNeeded = (anchorIndex: number) => {
      if (cache.size <= maxCacheSize) return;
      let furthestKey = -1;
      let maxDist = -1;

      for (const key of cache.keys()) {
        if (key === 0) continue; // Keep Frame 0 pinned as instant fallback
        const dist = Math.abs(key - anchorIndex);
        if (dist > maxDist) {
          maxDist = dist;
          furthestKey = key;
        }
      }

      if (furthestKey !== -1) {
        const evicted = cache.get(furthestKey);
        if (evicted && evicted.kind === "bitmap") {
          evicted.data.close();
        }
        cache.delete(furthestKey);
      }
    };

    const findNearestCachedFrame = (desired: number): DecodedFrame | null => {
      const exact = cache.get(desired);
      if (exact) return exact;

      for (let offset = 1; offset < frameCount; offset += 1) {
        const forward = desired + offset;
        if (forward < frameCount) {
          const hit = cache.get(forward);
          if (hit) return hit;
        }
        const backward = desired - offset;
        if (backward >= 0) {
          const hit = cache.get(backward);
          if (hit) return hit;
        }
      }
      return null;
    };

    const renderFrame = (desiredIndex: number) => {
      const clamped = Math.min(frameCount - 1, Math.max(0, desiredIndex));
      if (!forceRedrawRef.current && clamped === lastDrawnFrameRef.current) {
        return;
      }

      const frame = findNearestCachedFrame(clamped);
      if (!frame) return;

      drawCoverFrame(ctx, canvas.width, canvas.height, frame);
      lastDrawnFrameRef.current = clamped;
      forceRedrawRef.current = false;
    };

    const loadFrame = async (index: number) => {
      if (
        disposed ||
        cache.has(index) ||
        inFlight.has(index) ||
        failed.has(index)
      ) {
        return;
      }

      inFlight.add(index);
      activeFetches += 1;
      const controller = new AbortController();
      abortControllers.set(index, controller);

      const url = formatFrameUrl(activeBasePath, index, frameExtension);

      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (disposed) return;

        let decoded: DecodedFrame;
        if (typeof createImageBitmap === "function") {
          const bitmap = await createImageBitmap(blob);
          if (disposed) {
            bitmap.close();
            return;
          }
          decoded = {
            kind: "bitmap",
            data: bitmap,
            width: bitmap.width,
            height: bitmap.height,
          };
        } else {
          const objUrl = URL.createObjectURL(blob);
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new window.Image();
            el.onload = () => {
              URL.revokeObjectURL(objUrl);
              resolve(el);
            };
            el.onerror = () => {
              URL.revokeObjectURL(objUrl);
              reject(new Error("Image decode error"));
            };
            el.src = objUrl;
          });
          if (disposed) return;
          decoded = {
            kind: "img",
            data: img,
            width: img.naturalWidth,
            height: img.naturalHeight,
          };
        }

        const anchor = Math.round(targetFrameRef.current);
        cache.set(index, decoded);
        evictIfNeeded(anchor);

        // Immediately paint if this newly decoded frame matches or improves the current target
        const currentDesired = Math.round(smoothedFrameRef.current);
        if (
          index === currentDesired ||
          lastDrawnFrameRef.current === -1 ||
          Math.abs(index - currentDesired) <
            Math.abs(lastDrawnFrameRef.current - currentDesired)
        ) {
          forceRedrawRef.current = true;
          renderFrame(currentDesired);
        }
      } catch {
        if (!disposed && !controller.signal.aborted) {
          failed.add(index);
        }
      } finally {
        inFlight.delete(index);
        abortControllers.delete(index);
        activeFetches = Math.max(0, activeFetches - 1);
        if (!disposed) {
          pumpQueue();
        }
      }
    };

    const pickNextPriorityFrame = (): number | null => {
      const center = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(targetFrameRef.current))
      );
      const maxRadius = isMobile ? 36 : 64;

      if (!cache.has(0) && !inFlight.has(0) && !failed.has(0)) {
        return 0;
      }

      for (let offset = 0; offset < maxRadius; offset += 1) {
        const fwd = center + offset;
        if (
          fwd < frameCount &&
          !cache.has(fwd) &&
          !inFlight.has(fwd) &&
          !failed.has(fwd)
        ) {
          return fwd;
        }
        if (offset > 0) {
          const bwd = center - offset;
          if (
            bwd >= 0 &&
            !cache.has(bwd) &&
            !inFlight.has(bwd) &&
            !failed.has(bwd)
          ) {
            return bwd;
          }
        }
      }

      // Only backfill the full sequence when it fits inside the desktop cache ceiling
      if (!isMobile && frameCount <= maxCacheSize) {
        for (let i = 0; i < frameCount; i += 1) {
          if (!cache.has(i) && !inFlight.has(i) && !failed.has(i)) {
            return i;
          }
        }
      }

      return null;
    };

    const pumpQueue = () => {
      if (disposed) return;
      while (activeFetches < MAX_CONCURRENT_FRAMES) {
        const nextIdx = pickNextPriorityFrame();
        if (nextIdx === null) break;
        void loadFrame(nextIdx);
      }
    };

    const applyVisualTransforms = (progress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      const copyFade = Math.min(1, Math.max(0, (progress - 0.05) / 0.36));
      if (copyOverlayRef.current) {
        const opacity = 1 - copyFade;
        copyOverlayRef.current.style.opacity = String(opacity);
        copyOverlayRef.current.style.transform = `translate3d(0, ${
          -copyFade * 32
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

      const shouldCuePulse = progress < 0.16;
      setCueActive((prev) => (prev === shouldCuePulse ? prev : shouldCuePulse));
    };

    const stepLoop = () => {
      if (disposed) return;

      const diff = targetFrameRef.current - smoothedFrameRef.current;
      if (Math.abs(diff) <= 0.04) {
        smoothedFrameRef.current = targetFrameRef.current;
        renderFrame(Math.round(smoothedFrameRef.current));
        rafId = 0;
        return; // Auto-stop rAF loop cleanly once settled
      }

      smoothedFrameRef.current += diff * 0.22;
      renderFrame(Math.round(smoothedFrameRef.current));
      rafId = window.requestAnimationFrame(stepLoop);
    };

    const scheduleFrameStep = () => {
      if (disposed || !heroInView) return;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(stepLoop);
      }
    };

    const syncFromScroll = () => {
      if (disposed) return;
      const progress = Math.min(
        1,
        Math.max(
          0,
          (window.scrollY - trackTopRef.current) / scrollableRef.current
        )
      );
      lastProgressRef.current = progress;
      targetFrameRef.current = progress * (frameCount - 1);

      applyVisualTransforms(progress);
      pumpQueue();
      scheduleFrameStep();
    };

    const handleResize = () => {
      measureTrackAndResizeCanvas();
      syncFromScroll();
    };

    measureTrackAndResizeCanvas();
    const initialProgress = Math.min(
      1,
      Math.max(
        0,
        (window.scrollY - trackTopRef.current) / scrollableRef.current
      )
    );
    lastProgressRef.current = initialProgress;
    targetFrameRef.current = initialProgress * (frameCount - 1);
    smoothedFrameRef.current = targetFrameRef.current;
    applyVisualTransforms(initialProgress);

    // Begin progressive frame loading only after idle/brief defer so critical LCP & hydration finish first
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const beginLoading = () => {
      if (disposed) return;
      pumpQueue();
    };

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(beginLoading, { timeout: 250 });
    } else {
      timeoutHandle = window.setTimeout(beginLoading, 60);
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(container);

    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) window.clearTimeout(timeoutHandle);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("resize", handleResize);

      for (const controller of abortControllers.values()) {
        controller.abort();
      }
      abortControllers.clear();

      for (const entry of cache.values()) {
        if (entry.kind === "bitmap") {
          entry.data.close();
        }
      }
      cache.clear();
      lastDrawnFrameRef.current = -1;
    };
  }, [
    activeBasePath,
    canScrubCanvas,
    frameCount,
    frameExtension,
    heroInView,
    isMobile,
    preloaderDone,
  ]);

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
                start: "top 92%",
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

  return (
    <section id="hero" className="relative z-10 bg-[var(--bg-primary)]">
      {/* Tall Scroll Track Containing Full-Bleed Sticky Canvas Stage */}
      <div
        ref={scrollTrackRef}
        className={`relative w-full ${
          reducedMotion
            ? "h-[100dvh] min-h-[680px]"
            : "h-[330vh] md:h-[370vh]"
        }`}
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[var(--bg-surface)]">
          {/* Layer 0: Prioritised Responsive First-Frame Poster (instant paint, zero blank canvas) */}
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

          {/* Layer 1: GPU-Friendly Priority-Cached WebP Scroll Canvas */}
          {canScrubCanvas ? (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none relative z-[1] block h-full w-full"
            />
          ) : null}

          {/* Layer 2: Soft Editorial Alabaster Legibility Scrim */}
          <div
            ref={scrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
          >
            <div
              className="hidden md:block h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, rgba(246, 242, 236, 0.93) 0%, rgba(246, 242, 236, 0.80) 34%, rgba(246, 242, 236, 0.28) 60%, rgba(246, 242, 236, 0.04) 100%)",
              }}
            />
            <div
              className="block md:hidden h-full w-full"
              style={{
                background:
                  "linear-gradient(180deg, rgba(246, 242, 236, 0.88) 0%, rgba(246, 242, 236, 0.48) 46%, rgba(246, 242, 236, 0.88) 100%)",
              }}
            />
          </div>

          {/* Layer 3: Top-Anchored Responsive Hero Copy (Zero Font-Swap CLS) */}
          <div
            ref={copyOverlayRef}
            className="absolute inset-0 z-[3] flex items-start pt-[96px] sm:pt-[118px] lg:pt-[88px] lg:items-center"
          >
            <div className="atelier-container">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-[var(--text-muted)]">
                  <span
                    aria-hidden="true"
                    className="h-px w-6 bg-[var(--accent)]"
                  />
                  <span className="type-eyebrow">{hero.eyebrow}</span>
                </div>

                <h1 className="mt-5 type-hero-h1 text-[var(--text-ink)]">
                  {renderHeadlineWithAccent(
                    hero.headline,
                    hero.headlineItalicWord
                  )}
                </h1>

                <p className="mt-5 max-w-xl type-lead text-[var(--text-ink)]/85">
                  {hero.subheadline}
                </p>

                {/* Primary + Secondary CTAs */}
                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <m.a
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
                  </m.a>

                  <m.a
                    href={cta.secondaryHref}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHref(cta.secondaryHref);
                    }}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--bg-primary)]/90 px-6 py-3.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>{cta.secondaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </m.a>
                </div>

                {/* Service Anchor Pills */}
                <div className="mt-8">
                  <p className="mb-2.5 type-eyebrow text-[var(--text-muted)]">
                    Core Specialties
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hero.servicePills.map((pill) => (
                      <m.button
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
                        className="rounded-full bg-[var(--bg-primary)]/85 px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[var(--text-ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        {pill.label}
                      </m.button>
                    ))}
                  </div>
                </div>

                {/* Subtle Scroll Cue (pauses automatically when scrolled past or off-screen) */}
                {!reducedMotion ? (
                  <div ref={scrollCueRef} className="mt-7 inline-block">
                    <a
                      href="#hero-pillars"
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
                        {heroInView && cueActive ? (
                          <m.span
                            animate={{ y: ["-100%", "220%"] }}
                            transition={{
                              duration: 2.1,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="absolute inset-x-0 top-0 h-1/2 w-full bg-[var(--accent)]"
                          />
                        ) : null}
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--accent)] transition-opacity group-hover:opacity-75">
                        {hero.scrollCueLabel || "Scroll to Explore"}
                      </span>
                    </a>
                  </div>
                ) : null}
              </div>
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

      {/* Bottom Hero Editorial Beauty Cards */}
      <div id="hero-pillars" className="atelier-container">
        <div
          ref={pillarsGridRef}
          className="py-12 lg:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5"
        >
          {hero.pillars.map((pillar) => (
            <div key={pillar.id} data-hero-pillar>
              <m.div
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
              </m.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
