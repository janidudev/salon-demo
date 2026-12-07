"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
import { clientConfig } from "@/lib/config";

export function BeforeAfterCompare() {
  const { beforeAfter } = clientConfig.gallery;
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const updateFromPointer = useCallback((clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(100, Math.max(0, Math.round(rawPercent)));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromPointer(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromPointer(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  return (
    <div className="rounded-[26px] bg-[var(--bg-surface)]/65 p-6 sm:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Study Metadata & Instant View Toggles */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[var(--bg-primary)] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
              {beforeAfter.category}
            </span>
            {beforeAfter.isDemoLookbook ? (
              <span className="rounded-full bg-[var(--bg-primary)]/70 px-3.5 py-1 text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Lookbook Slot
              </span>
            ) : null}
          </div>

          <h3 className="type-card-h3 text-[var(--text-ink)]">
            {beforeAfter.title}
          </h3>

          <p className="type-body text-[var(--text-muted)]">
            {beforeAfter.caption}
          </p>

          {/* Instant Before / Split / After Toggles */}
          <div className="pt-2">
            <p className="mb-2.5 type-eyebrow text-[var(--text-muted)]">
              Quick View
            </p>
            <div className="inline-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPosition(100)}
                aria-pressed={position >= 90}
                className={`rounded-full px-4 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  position >= 90
                    ? "bg-[var(--bg-contrast)] text-[var(--text-on-contrast)]"
                    : "bg-[var(--bg-primary)] text-[var(--text-ink)] hover:text-[var(--accent)]"
                }`}
              >
                Before
              </button>
              <button
                type="button"
                onClick={() => setPosition(50)}
                aria-pressed={position > 10 && position < 90}
                className={`rounded-full px-4 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  position > 10 && position < 90
                    ? "bg-[var(--bg-contrast)] text-[var(--text-on-contrast)]"
                    : "bg-[var(--bg-primary)] text-[var(--text-ink)] hover:text-[var(--accent)]"
                }`}
              >
                50 / 50 Split
              </button>
              <button
                type="button"
                onClick={() => setPosition(0)}
                aria-pressed={position <= 10}
                className={`rounded-full px-4 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  position <= 10
                    ? "bg-[var(--bg-contrast)] text-[var(--text-on-contrast)]"
                    : "bg-[var(--bg-primary)] text-[var(--text-ink)] hover:text-[var(--accent)]"
                }`}
              >
                After
              </button>
            </div>
          </div>

          {/* Accessible Range Slider */}
          <div className="pt-2 max-w-xs">
            <label
              htmlFor="before-after-range"
              className="mb-1.5 flex items-center justify-between text-[13px] text-[var(--text-muted)]"
            >
              <span>Drag or slide to compare</span>
              <span className="font-medium tabular-nums">{position}%</span>
            </label>
            <input
              id="before-after-range"
              type="range"
              min={0}
              max={100}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label="Before and after hair comparison slider"
              className="w-full accent-[var(--accent)] cursor-ew-resize"
            />
          </div>
        </div>

        {/* Right Interactive Split Frame */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-full max-w-[560px] aspect-[509/480] overflow-hidden rounded-[20px] bg-[var(--bg-surface)] shadow-md select-none touch-none cursor-ew-resize"
          >
            {/* Base Layer: After Image */}
            <Image
              src={beforeAfter.afterImagePath}
              alt={beforeAfter.afterLabel}
              fill
              sizes="(max-width: 1024px) 92vw, 560px"
              draggable={false}
              className="object-cover object-center pointer-events-none"
            />

            {/* Top Clipped Layer: Before Image */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                clipPath: `inset(0 ${100 - position}% 0 0)`,
              }}
            >
              <Image
                src={beforeAfter.beforeImagePath}
                alt={beforeAfter.beforeLabel}
                fill
                sizes="(max-width: 1024px) 92vw, 560px"
                draggable={false}
                className="object-cover object-center pointer-events-none"
              />
            </div>

            {/* Top Labels */}
            <span
              className="pointer-events-none absolute top-4 left-4 rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-on-contrast)] backdrop-blur-md"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--bg-contrast) 68%, transparent)",
              }}
            >
              {beforeAfter.beforeLabel}
            </span>
            <span
              className="pointer-events-none absolute top-4 right-4 rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-on-contrast)] backdrop-blur-md"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--bg-contrast) 68%, transparent)",
              }}
            >
              {beforeAfter.afterLabel}
            </span>

            {/* Vertical Divider & Drag Handle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--bg-primary)]/90 shadow-[0_0_12px_rgba(0,0,0,0.3)]"
              style={{ left: `${position}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--bg-primary)] text-[var(--text-ink)] shadow-md">
                <MoveHorizontal className="h-4 w-4" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
