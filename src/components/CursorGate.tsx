"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const ChampagneCursor = dynamic(
  () => import("@/components/ChampagneCursor").then((m) => m.ChampagneCursor),
  { ssr: false }
);

function subscribePointer(callback: () => void) {
  const ptr = window.matchMedia("(pointer: fine) and (hover: hover)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  ptr.addEventListener("change", callback);
  motion.addEventListener("change", callback);
  return () => {
    ptr.removeEventListener("change", callback);
    motion.removeEventListener("change", callback);
  };
}

function getCanShowDesktopCursor(): boolean {
  return (
    window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function getServerFalse(): boolean {
  return false;
}

export function CursorGate() {
  const shouldLoadCursor = useSyncExternalStore(
    subscribePointer,
    getCanShowDesktopCursor,
    getServerFalse
  );

  if (!shouldLoadCursor) {
    return null;
  }

  return <ChampagneCursor />;
}
