interface PreviewWordmarkProps {
  tone?: "dark" | "light";
  className?: string;
}

export function PreviewWordmark({
  tone = "dark",
  className = "h-5 w-auto",
}: PreviewWordmarkProps) {
  const letterStroke = tone === "light" ? "#F6F2EC" : "#26211D";

  return (
    <svg
      viewBox="104 20 472 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PREVIEW"
      className={className}
    >
      {/* Espresso / Ivory Geometric PREVIEW Lettering */}
      <g
        stroke={letterStroke}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* P */}
        <path d="M 109.0 95.9 L 109.0 24.1" />
        <path d="M 109.0 24.1 L 130.0 24.1 A 18.45 18.45 0 0 1 130.0 61.0 L 109.0 61.0" />

        {/* R */}
        <path d="M 181.0 95.9 L 181.0 24.1" />
        <path d="M 181.0 24.1 L 202.0 24.1 A 17.95 17.95 0 0 1 202.0 60.0 L 181.0 60.0" />
        <path d="M 202.0 60.0 L 223.5 95.9" />

        {/* E1 */}
        <path d="M 255.0 26.2 L 255.0 95.9" />
        <path d="M 255.0 59.5 L 285.5 59.5" />
        <path d="M 255.0 95.9 L 290.8 95.9" />

        {/* V */}
        <path d="M 323.0 24.1 L 346.9 95.9 L 370.8 24.1" />

        {/* I */}
        <path d="M 403.0 24.1 L 403.0 95.9" />

        {/* E2 */}
        <path d="M 435.2 26.2 L 435.2 95.9" />
        <path d="M 435.2 59.5 L 465.7 59.5" />
        <path d="M 435.2 95.9 L 471.0 95.9" />

        {/* W */}
        <path d="M 503.2 24.1 L 520.2 95.9 L 537.1 38.0 L 554.0 95.9 L 571.0 24.1" />
      </g>

      {/* Champagne-Bronze Top Horizontal Bars on E1 and E2 (#B28C68) */}
      <g
        stroke="#B28C68"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M 255.0 24.1 L 288.8 24.1" />
        <path d="M 435.2 24.1 L 469.0 24.1" />
      </g>
    </svg>
  );
}
