"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};

/* Studio's Presentation tool shows the site in an iframe (or a window it opened itself). */
const inStudio = () => window.self !== window.top || !!window.opener;

/*
 * Rendered only while Draft Mode (edit mode) is on.
 *  - inside Studio: the click-to-edit overlays (children)
 *  - in a normal tab: no overlays, just a button to leave edit mode
 */
export default function DraftModeControls({ children }: { children: ReactNode }) {
  const studio = useSyncExternalStore<boolean | null>(noop, inStudio, () => null);

  if (studio === null) return null;
  if (studio) return children;

  return (
    // a plain <a> on purpose: <Link> would prefetch the route
    <a
      href="/api/draft-mode/disable"
      className="fixed bottom-4 start-4 z-[60] rounded-full bg-gold px-5 py-3 text-[15px] font-extrabold text-[#0d2a5c] no-underline shadow-[0_8px_24px_rgba(0,0,0,0.35)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal"
    >
      وضع التحرير مفعّل — اضغط للخروج
    </a>
  );
}
