"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useBooking } from "@/context/BookingContext";
import { getGsap } from "@/lib/gsap";

const SESSION_KEY = "preview_preloader_seen_v1";

interface BezierStroke {
  p0x: number;
  p0y: number;
  cp1x: number;
  cp1y: number;
  cp2x: number;
  cp2y: number;
  p1x: number;
  p1y: number;
}

// Initial symmetric curved strokes orbiting around shared centre (340, 60)
const ORBIT_STROKE_1: BezierStroke = {
  p0x: 319.5,
  p0y: 44.0,
  cp1x: 331.0,
  cp1y: 31.0,
  cp2x: 349.0,
  cp2y: 31.0,
  p1x: 360.5,
  p1y: 44.0,
};

const ORBIT_STROKE_2: BezierStroke = {
  p0x: 319.5,
  p0y: 76.0,
  cp1x: 331.0,
  cp1y: 89.0,
  cp2x: 349.0,
  cp2y: 89.0,
  p1x: 360.5,
  p1y: 76.0,
};

// Target straightened horizontal top bars connecting flush to E1 and E2 stems
const TARGET_E1_BAR: BezierStroke = {
  p0x: 255.0,
  p0y: 24.1,
  cp1x: 266.2,
  cp1y: 24.1,
  cp2x: 277.6,
  cp2y: 24.1,
  p1x: 288.8,
  p1y: 24.1,
};

const TARGET_E2_BAR: BezierStroke = {
  p0x: 435.2,
  p0y: 24.1,
  cp1x: 446.4,
  cp1y: 24.1,
  cp2x: 457.8,
  cp2y: 24.1,
  p1x: 469.0,
  p1y: 24.1,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function interpolateBezierPath(
  from: BezierStroke,
  to: BezierStroke,
  t: number
): string {
  const p0x = lerp(from.p0x, to.p0x, t).toFixed(2);
  const p0y = lerp(from.p0y, to.p0y, t).toFixed(2);
  const cp1x = lerp(from.cp1x, to.cp1x, t).toFixed(2);
  const cp1y = lerp(from.cp1y, to.cp1y, t).toFixed(2);
  const cp2x = lerp(from.cp2x, to.cp2x, t).toFixed(2);
  const cp2y = lerp(from.cp2y, to.cp2y, t).toFixed(2);
  const p1x = lerp(from.p1x, to.p1x, t).toFixed(2);
  const p1y = lerp(from.p1y, to.p1y, t).toFixed(2);

  return `M ${p0x} ${p0y} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p1x} ${p1y}`;
}

function subscribeNoop() {
  return () => {};
}

function getClientAlreadySeen(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerAlreadySeen(): boolean {
  return false;
}

export function PreviewPreloader() {
  const { markPreloaderDone, lockScroll, unlockScroll } = useBooking();

  const alreadySeen = useSyncExternalStore(
    subscribeNoop,
    getClientAlreadySeen,
    getServerAlreadySeen
  );

  const [dismissed, setDismissed] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const orbitGroupRef = useRef<SVGGElement>(null);
  const stroke1Ref = useRef<SVGPathElement>(null);
  const stroke2Ref = useRef<SVGPathElement>(null);
  const lettersGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (alreadySeen) {
      const raf = window.requestAnimationFrame(() => {
        markPreloaderDone();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const overlay = overlayRef.current;
    const svg = svgRef.current;
    const orbitGroup = orbitGroupRef.current;
    const stroke1 = stroke1Ref.current;
    const stroke2 = stroke2Ref.current;
    const lettersGroup = lettersGroupRef.current;

    if (!overlay || !svg || !orbitGroup || !stroke1 || !stroke2 || !lettersGroup) {
      const raf = window.requestAnimationFrame(() => {
        setDismissed(true);
        markPreloaderDone();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore private mode storage restriction
    }

    lockScroll();
    let scrollReleased = false;
    const releaseScrollOnce = () => {
      if (!scrollReleased) {
        scrollReleased = true;
        unlockScroll();
      }
    };

    const finishImmediately = () => {
      overlay.style.willChange = "auto";
      svg.style.willChange = "auto";
      orbitGroup.style.willChange = "auto";
      releaseScrollOnce();
      markPreloaderDone();
      setDismissed(true);
    };

    const failsafeTimer = window.setTimeout(finishImmediately, 2400);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let ctx: ReturnType<ReturnType<typeof getGsap>["gsap"]["context"]> | null =
      null;

    try {
      const { gsap } = getGsap();

      ctx = gsap.context(() => {
        const letterNodes = lettersGroup.querySelectorAll("[data-preview-letter]");

        if (prefersReducedMotion) {
          // Instant static completed PREVIEW wordmark -> brief gentle reveal
          stroke1.setAttribute(
            "d",
            interpolateBezierPath(ORBIT_STROKE_1, TARGET_E1_BAR, 1)
          );
          stroke2.setAttribute(
            "d",
            interpolateBezierPath(ORBIT_STROKE_2, TARGET_E2_BAR, 1)
          );
          gsap.set(orbitGroup, { opacity: 1, scale: 1, rotation: 0 });
          gsap.set(letterNodes, { opacity: 1, y: 0 });

          const reducedTl = gsap.timeline({
            onComplete: () => {
              window.clearTimeout(failsafeTimer);
              finishImmediately();
            },
          });

          reducedTl
            .to(overlay, {
              opacity: 0,
              duration: 0.25,
              delay: 0.3,
              ease: "power2.out",
              onStart: () => {
                overlay.style.pointerEvents = "none";
                releaseScrollOnce();
                markPreloaderDone();
              },
            });
          return;
        }

        // Initial positions prior to 0.00s start
        stroke1.setAttribute(
          "d",
          interpolateBezierPath(ORBIT_STROKE_1, TARGET_E1_BAR, 0)
        );
        stroke2.setAttribute(
          "d",
          interpolateBezierPath(ORBIT_STROKE_2, TARGET_E2_BAR, 0)
        );

        gsap.set(orbitGroup, {
          opacity: 0,
          scale: 0.88,
          rotation: 0,
          svgOrigin: "340 60",
        });
        gsap.set(letterNodes, { opacity: 0, y: 5 });

        const morphProxy = { t: 0 };

        const tl = gsap.timeline({
          onComplete: () => {
            window.clearTimeout(failsafeTimer);
            finishImmediately();
          },
        });

        // 0.00s - 0.15s: Appearance of the two curved bronze strokes
        tl.to(
          orbitGroup,
          {
            opacity: 1,
            scale: 1,
            duration: 0.15,
            ease: "power2.out",
          },
          0
        );

        // 0.15s - 0.95s: Two clockwise rotations (720deg) with graceful deceleration
        tl.to(
          orbitGroup,
          {
            rotation: 720,
            duration: 0.8,
            ease: "power3.out",
            onStart: () => {
              orbitGroup.style.willChange = "transform";
            },
            onComplete: () => {
              orbitGroup.style.willChange = "auto";
            },
          },
          0.15
        );

        // 0.95s - 1.45s: Separate, straighten into E top bars & reveal PREVIEW letters
        tl.to(
          morphProxy,
          {
            t: 1,
            duration: 0.5,
            ease: "power3.inOut",
            onUpdate: () => {
              stroke1.setAttribute(
                "d",
                interpolateBezierPath(
                  ORBIT_STROKE_1,
                  TARGET_E1_BAR,
                  morphProxy.t
                )
              );
              stroke2.setAttribute(
                "d",
                interpolateBezierPath(
                  ORBIT_STROKE_2,
                  TARGET_E2_BAR,
                  morphProxy.t
                )
              );
            },
          },
          0.95
        );

        tl.to(
          letterNodes,
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.025,
            ease: "power2.out",
          },
          1.02
        );

        // 1.45s - 1.70s: Hold completed PREVIEW wordmark in quiet stillness

        // 1.70s - 2.00s: Fade wordmark + upward mask reveal of the website
        tl.to(
          svg,
          {
            opacity: 0,
            y: -8,
            duration: 0.18,
            ease: "power2.in",
            onStart: () => {
              svg.style.willChange = "transform, opacity";
            },
            onComplete: () => {
              svg.style.willChange = "auto";
            },
          },
          1.7
        );

        tl.to(
          overlay,
          {
            yPercent: -100,
            duration: 0.28,
            ease: "power3.inOut",
            onStart: () => {
              overlay.style.willChange = "transform";
              overlay.style.pointerEvents = "none";
              releaseScrollOnce();
              markPreloaderDone();
            },
            onComplete: () => {
              overlay.style.willChange = "auto";
            },
          },
          1.72
        );
      }, overlayRef);
    } catch {
      window.clearTimeout(failsafeTimer);
      finishImmediately();
    }

    return () => {
      window.clearTimeout(failsafeTimer);
      overlay.style.willChange = "auto";
      svg.style.willChange = "auto";
      orbitGroup.style.willChange = "auto";
      ctx?.revert();
      releaseScrollOnce();
    };
  }, [alreadySeen, lockScroll, markPreloaderDone, unlockScroll]);

  if (alreadySeen || dismissed) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-label="Loading preview"
      data-testid="preview-preloader"
      className="fixed inset-0 z-[80] flex h-[100dvh] w-screen items-center justify-center overflow-hidden bg-[#F4F1E9] select-none pointer-events-auto"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 680 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="PREVIEW"
        className="h-auto w-[82vw] max-w-[330px] sm:w-[70vw] sm:max-w-[500px] lg:w-[56vw] lg:max-w-[640px]"
      >
        {/* Espresso PREVIEW Lettering (#26211D) */}
        <g
          ref={lettersGroupRef}
          stroke="#26211D"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          {/* P */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 109.0 95.9 L 109.0 24.1" />
            <path d="M 109.0 24.1 L 130.0 24.1 A 18.45 18.45 0 0 1 130.0 61.0 L 109.0 61.0" />
          </g>

          {/* R */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 181.0 95.9 L 181.0 24.1" />
            <path d="M 181.0 24.1 L 202.0 24.1 A 17.95 17.95 0 0 1 202.0 60.0 L 181.0 60.0" />
            <path d="M 202.0 60.0 L 223.5 95.9" />
          </g>

          {/* E1 (Stem + Middle + Bottom; Top bar supplied by Bronze Stroke 1) */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 255.0 26.2 L 255.0 95.9" />
            <path d="M 255.0 59.5 L 285.5 59.5" />
            <path d="M 255.0 95.9 L 290.8 95.9" />
          </g>

          {/* V */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 323.0 24.1 L 346.9 95.9 L 370.8 24.1" />
          </g>

          {/* I */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 403.0 24.1 L 403.0 95.9" />
          </g>

          {/* E2 (Stem + Middle + Bottom; Top bar supplied by Bronze Stroke 2) */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 435.2 26.2 L 435.2 95.9" />
            <path d="M 435.2 59.5 L 465.7 59.5" />
            <path d="M 435.2 95.9 L 471.0 95.9" />
          </g>

          {/* W */}
          <g data-preview-letter style={{ opacity: 0 }}>
            <path d="M 503.2 24.1 L 520.2 95.9 L 537.1 38.0 L 554.0 95.9 L 571.0 24.1" />
          </g>
        </g>

        {/* Animated Champagne-Bronze Orbital Strokes -> E1 & E2 Top Bars (#B28C68) */}
        <g
          ref={orbitGroupRef}
          style={{ opacity: 0 }}
          stroke="#B28C68"
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        >
          <path ref={stroke1Ref} d="M 319.5 44.0 C 331.0 31.0 349.0 31.0 360.5 44.0" />
          <path ref={stroke2Ref} d="M 319.5 76.0 C 331.0 89.0 349.0 89.0 360.5 76.0" />
        </g>
      </svg>
    </div>
  );
}
