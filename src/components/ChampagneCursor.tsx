"use client";

import { useEffect, useState } from "react";
import { m, useMotionValue, useSpring } from "framer-motion";

type HoverMode = "default" | "interactive" | "media" | "text";

const TEXT_INPUT_SELECTOR = "input:not([type='hidden']):not([type='range']), textarea";
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="option"], [role="listbox"], select, label, input[type="range"]';
const MEDIA_SELECTOR = 'img, video, [data-cursor="media"]';

export function ChampagneCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverMode, setHoverMode] = useState<HoverMode>("default");
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  // Inner dot tracks pointer 1:1 (zero lag); outer halo trails lightly
  const haloX = useSpring(rawX, { stiffness: 520, damping: 32, mass: 0.22 });
  const haloY = useSpring(rawY, { stiffness: 520, damping: 32, mass: 0.22 });

  useEffect(() => {
    const pointerQuery = window.matchMedia("(pointer: fine) and (hover: hover)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      const active = pointerQuery.matches && !motionQuery.matches;
      setEnabled(active);
      if (active) {
        document.documentElement.classList.add("has-champagne-cursor");
      } else {
        document.documentElement.classList.remove("has-champagne-cursor");
      }
    };

    updateEnabled();
    pointerQuery.addEventListener("change", updateEnabled);
    motionQuery.addEventListener("change", updateEnabled);

    return () => {
      pointerQuery.removeEventListener("change", updateEnabled);
      motionQuery.removeEventListener("change", updateEnabled);
      document.documentElement.classList.remove("has-champagne-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const resolveHoverMode = (target: EventTarget | null): HoverMode => {
      if (!(target instanceof Element)) return "default";
      if (target.closest(TEXT_INPUT_SELECTOR)) return "text";
      if (target.closest(INTERACTIVE_SELECTOR)) return "interactive";
      if (target.closest(MEDIA_SELECTOR)) return "media";
      return "default";
    };

    const handlePointerMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);
      setHoverMode(resolveHoverMode(event.target));
    };

    const handlePointerLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    const handlePointerDown = () => setPressed(true);
    const handlePointerUp = () => setPressed(false);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) {
    return null;
  }

  const haloScale = pressed
    ? 0.85
    : hoverMode === "media"
      ? 1.45
      : hoverMode === "interactive"
        ? 1.35
        : 1;

  const dotScale = pressed
    ? 1.2
    : hoverMode !== "default"
      ? 0.85
      : 1;

  return (
    <div
      aria-hidden="true"
      data-testid="champagne-cursor"
      data-cursor-mode={hoverMode}
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {/* Lightweight Champagne Gold Halo */}
      <m.div
        style={{
          x: haloX,
          y: haloY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible && hoverMode !== "text" ? 1 : 0,
          scale: haloScale,
          backgroundColor:
            hoverMode === "media"
              ? "rgba(246, 242, 236, 0.14)"
              : hoverMode === "interactive"
                ? "rgba(156, 126, 88, 0.10)"
                : "rgba(156, 126, 88, 0)",
        }}
        transition={{
          opacity: { duration: 0.15 },
          scale: { type: "spring", stiffness: 450, damping: 28 },
          backgroundColor: { duration: 0.15 },
        }}
        className="fixed top-0 left-0 h-5 w-5 rounded-full border border-[#9C7E58]/75"
      />

      {/* Instant 1:1 Champagne Gold Centre Dot */}
      <m.div
        style={{
          x: rawX,
          y: rawY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible && hoverMode !== "text" ? 1 : 0,
          scale: dotScale,
        }}
        transition={{
          opacity: { duration: 0.12 },
          scale: { type: "spring", stiffness: 520, damping: 30 },
        }}
        className="fixed top-0 left-0 h-1 w-1 rounded-full bg-[#9C7E58]"
      />
    </div>
  );
}
