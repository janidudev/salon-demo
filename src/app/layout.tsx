import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import type { CSSProperties } from "react";
import { BookingProvider } from "@/context/BookingContext";
import { CursorGate } from "@/components/CursorGate";
import { PreviewPreloader } from "@/components/PreviewPreloader";
import { ScrollProgressRail } from "@/components/ScrollProgressRail";
import { clientConfig } from "@/lib/config";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

function hexToRgba(hex: string, alpha: number, fallback: string): string {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return fallback;
}

export const metadata: Metadata = {
  title: clientConfig.meta.seoTitle,
  description: clientConfig.meta.seoDescription,
  openGraph: {
    title: clientConfig.meta.seoTitle,
    description: clientConfig.meta.seoDescription,
    locale: (clientConfig.meta.locale || "en-GB").replace("-", "_"),
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { theme, meta } = clientConfig;
  const bgContrast = theme.bgContrast || theme.textInk;
  const bgContrastSurface = theme.bgContrastSurface || bgContrast;
  const textOnContrast = theme.textOnContrast || theme.bgPrimary;
  const textMutedOnContrast = theme.textMutedOnContrast || theme.bgSurface;

  const themeVariables = {
    "--bg-primary": theme.bgPrimary,
    "--bg-surface": theme.bgSurface,
    "--text-ink": theme.textInk,
    "--text-muted": theme.textMuted,
    "--accent": theme.accent,
    "--accent-contrast": theme.accentContrast,
    "--bg-contrast": bgContrast,
    "--bg-contrast-surface": bgContrastSurface,
    "--text-on-contrast": textOnContrast,
    "--text-muted-on-contrast": textMutedOnContrast,
    "--border-hairline": hexToRgba(theme.textInk, 0.08, "rgba(29, 24, 21, 0.08)"),
    "--border-hairline-dark": hexToRgba(
      textOnContrast,
      0.10,
      "rgba(246, 242, 236, 0.10)"
    ),
  } as CSSProperties;

  return (
    <html
      lang={meta.locale || "en-GB"}
      className={manrope.variable}
      style={themeVariables}
    >
      <body className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-ink)] font-body antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-contrast)]">
        {/* Subtle Z-0 ambient editorial radial warmth */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 84% 12%, color-mix(in srgb, var(--accent) 5%, transparent) 0%, transparent 48%), radial-gradient(circle at 12% 76%, color-mix(in srgb, var(--bg-surface) 45%, transparent) 0%, transparent 55%)",
          }}
        />
        <BookingProvider>
          <PreviewPreloader />
          <CursorGate />
          <ScrollProgressRail />
          {children}
        </BookingProvider>
      </body>
    </html>
  );
}
