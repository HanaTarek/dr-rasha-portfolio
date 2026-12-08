"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};

/*
 * "frame"  : inside Studio's Presentation tool
 * "window" : a tab or window opened by another page (may be Studio's pop-out preview)
 * "tab"    : a normal tab
 */
const where = () =>
  window.self !== window.top ? "frame" : window.opener ? "window" : "tab";

/*
 * Rendered only while Draft Mode (edit mode) is on.
 * The exit button shows everywhere except inside Studio's frame.
 * The click-to-edit overlays (children) show only where Studio may be connected.
 */
export default function DraftModeControls({ children }: { children: ReactNode }) {
  const place = useSyncExternalStore<string | null>(noop, where, () => null);
  if (place === null) return null;

  return (
    <>
      {place !== "tab" && children}
      {place !== "frame" && (
        // a plain <a> on purpose: <Link> would prefetch the route
        <a
          href="/api/draft-mode/disable"
          className="fixed bottom-4 start-4 z-[2147483647] rounded-full bg-gold px-5 py-3 text-[15px] font-extrabold text-[#0d2a5c] no-underline shadow-[0_8px_24px_rgba(0,0,0,0.35)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          وضع التحرير مفعّل — اضغط للخروج
        </a>
      )}
    </>
  );
}
