"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import logoLight from "@/assets/logo.png";
import logoDark from "@/assets/logod.png";

const links = [
  { label: "الرئيسية", href: "/" },
  { label: "لقاءات", href: "/interviews" },
  { label: "الكتب", href: "/books" },
  { label: "الرسائل", href: "/research" },
  { label: "المقالات", href: "/articles" },
  { label: "الشهادات", href: "/certificates" },
  { label: "المعرض", href: "/gallery" },
];

const focusGold =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";

/* Change the width here; the height follows the image's own ratio */
const logoSize = "h-[48px] w-auto max-[1040px]:h-[38px]";

/*
 * Two layouts, switched at 1040px (six links no longer fit beside the brand below that):
 *  - wide:   brand | links | theme toggle | CTA   (as before)
 *  - narrow: brand | theme toggle | menu button, and the links + CTA open as a panel under
 *            the bar. No horizontal scrolling, so no link is ever hidden off-screen.
 */
export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const close = () => setOpen(false);

  // Esc closes the menu; so does a tap anywhere outside the header
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // growing the window past the breakpoint must not leave the menu "open"
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1041px)");
    const onChange = () => mq.matches && close();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      ref={headerRef}
      className="sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-line bg-bg"
    >
      <div className="mx-auto flex min-h-[72px] max-w-[1120px] items-center gap-5 px-5 max-[1040px]:min-h-[60px] max-[1040px]:gap-2">
        {/* Brand: both logos are rendered, CSS shows the right one (no flash) */}
        <Link
          href="/"
          onClick={close}
          className="flex min-w-0 shrink-0 items-center gap-3 no-underline max-[1040px]:shrink max-[1040px]:gap-2"
        >
          <Image
            src={logoLight}
            alt=""
            loading="eager"
            className={`${logoSize} shrink-0 dark:hidden`}
          />
          <Image
            src={logoDark}
            alt=""
            loading="eager"
            className={`${logoSize} hidden shrink-0 dark:block`}
          />
          <span className="min-w-0">
            <b className="block truncate text-[17px] font-extrabold leading-snug max-[1040px]:text-base">
              أ.د. رشا محمد أشرف
            </b>
            <small className="block truncate text-[13px] font-semibold leading-snug text-teal">
              أستاذ علم النفس الرياضي
            </small>
          </span>
        </Link>

        {/* Wide layout: inline links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="mx-auto flex gap-1 max-[1040px]:hidden"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-base font-semibold text-ink no-underline hover:bg-surface aria-[current=page]:bg-surface aria-[current=page]:text-teal ${focusGold}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="تبديل الوضع الفاتح والداكن"
          title="تبديل الوضع الفاتح والداكن"
          aria-pressed={isDark}
          className={`grid size-[42px] shrink-0 cursor-pointer place-items-center rounded-full
                      border border-line bg-bg p-0 text-ink hover:bg-surface
                      max-[1040px]:ms-auto max-[1040px]:size-[40px] ${focusGold}`}
        >
          {/* Moon (shown in light mode) */}
          <svg
            className="dark:hidden"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
          {/* Sun (shown in dark mode) */}
          <svg
            className="hidden dark:block"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </button>

        {/* Wide layout: CTA ("/#contact" so it also works from other pages) */}
        <Link
          href="/#contact"
          className="shrink-0 rounded-full bg-gold px-[26px] py-[9px] font-extrabold text-[#0d2a5c] no-underline
             focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal
             max-[1040px]:hidden"
        >
          تواصل
        </Link>

        {/* Narrow layout: menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={`hidden size-[40px] shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-bg p-0 text-ink hover:bg-surface max-[1040px]:grid ${focusGold}`}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6 6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Narrow layout: dropdown panel */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="التنقل الرئيسي"
          className="min-[1041px]:hidden absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-bg shadow-[0_18px_30px_rgba(0,0,0,0.25)]"
        >
          <ul className="mx-auto grid max-w-[1120px] gap-1 px-5 pt-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`flex min-h-12 items-center rounded-xl border-s-4 border-transparent px-4 text-[17px] font-bold text-ink no-underline hover:bg-surface aria-[current=page]:border-gold aria-[current=page]:bg-surface aria-[current=page]:text-teal ${focusGold}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mx-auto max-w-[1120px] px-5 pb-4 pt-3">
            <Link
              href="/#contact"
              onClick={close}
              className={`grid min-h-12 place-items-center rounded-xl bg-gold px-6 font-extrabold text-[#0d2a5c] no-underline ${focusGold}`}
            >
              تواصل
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
