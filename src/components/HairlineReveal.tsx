"use client";

interface HairlineRevealProps {
  className?: string;
  dark?: boolean;
  withTicks?: boolean;
}

/**
 * Simplified subtle editorial divider without rigid drafting ticks or full-width cages.
 */
export function HairlineReveal({
  className = "",
  dark = false,
}: HairlineRevealProps) {
  const lineColor = dark
    ? "bg-[var(--border-hairline-dark)]"
    : "bg-[var(--border-hairline)]";

  return (
    <div className={`w-full py-2 ${className}`}>
      <div className={`mx-auto h-px w-24 rounded-full opacity-75 ${lineColor}`} />
    </div>
  );
}
