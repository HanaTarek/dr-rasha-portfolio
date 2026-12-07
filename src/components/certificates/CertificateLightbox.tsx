"use client";

import { useEffect, useRef } from "react";
import {
  CATEGORY_META,
  type CertificateView,
} from "@/lib/certificate-meta";
import CategoryIcon from "./CategoryIcon";

const focusGold =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";

const navBtn = `absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-bg/90 text-ink backdrop-blur transition-colors hover:bg-teal hover:text-white motion-reduce:transition-none ${focusGold}`;

/*
 * The "slideshow" lives here: a native <dialog> (focus trap, Esc, inert page behind it all
 * for free) showing ONE certificate at full size with its full description, and prev/next
 * to flip through the whole filtered set: buttons, arrow keys, or a swipe on touch screens.
 * The page is RTL, so "next" is on the LEFT and ArrowLeft moves forward.
 */
export default function CertificateLightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: CertificateView[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const isOpen = index !== null;
  const count = items.length;

  // open / close the native dialog from state
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  // lock page scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    el.style.overflow = "hidden";
    return () => {
      el.style.overflow = prev;
    };
  }, [isOpen]);

  // warm the cache for the neighbours so flipping feels instant
  useEffect(() => {
    if (index === null || count < 2) return;
    [(index + 1) % count, (index - 1 + count) % count].forEach((i) => {
      const img = new window.Image();
      img.src = items[i].full.src;
    });
  }, [index, count, items]);

  const go = (delta: number) => {
    if (index === null || count < 2) return;
    onIndex((index + delta + count) % count);
  };

  const item = index !== null ? items[index] : undefined;

  return (
    <dialog
      ref={ref}
      aria-label="عرض الشهادة"
      onClose={onClose}
      onClick={(e) => {
        // a click on the dim backdrop reports the <dialog> itself as the target
        if (e.target === ref.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(-1);
        }
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(1100px,calc(100%-24px))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink open:flex open:flex-col backdrop:bg-black/80"
    >
      {item && (
        <>
          {/* top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <span className="inline-flex items-center gap-2 text-[15px] font-bold text-muted">
              <span className="text-teal">
                <CategoryIcon category={item.category} />
              </span>
              {CATEGORY_META[item.category].label}
              {count > 1 && (
                <span
                  dir="ltr"
                  className="rounded-full border border-line bg-bg px-2.5 text-[13px] font-extrabold text-teal"
                >
                  {index! + 1} / {count}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className={`grid size-9 cursor-pointer place-items-center rounded-full border border-line bg-bg text-ink hover:bg-teal hover:text-white ${focusGold}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[3fr_2fr] lg:overflow-hidden">
            {/* image */}
            <div
              className="relative grid place-items-center bg-bg p-4 lg:min-h-0"
              onTouchStart={(e) => {
                touchX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                touchX.current = null;
                // RTL: swiping left = next
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={item.id}
                src={item.full.src}
                srcSet={item.full.srcSet}
                sizes="(min-width: 1024px) 660px, 95vw"
                alt={item.alt}
                width={item.width}
                height={item.height}
                className="block h-auto max-h-[44dvh] w-auto max-w-full rounded-md border border-line object-contain shadow-[0_6px_22px_rgba(13,42,92,0.18)] lg:max-h-[calc(100dvh-112px)]"
              />

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="الشهادة السابقة"
                    className={`${navBtn} right-3`}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="الشهادة التالية"
                    className={`${navBtn} left-3`}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M15 6l-6 6 6 6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* details */}
            <div className="border-t border-line p-5 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-s">
              <h2 className="mb-3 text-[clamp(20px,2.4vw,24px)] font-extrabold leading-relaxed text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
                {item.title}
              </h2>

              {(item.issuer || item.dateLabel) && (
                <dl className="mb-4 grid gap-1 rounded-lg border border-s-4 border-line border-s-teal bg-bg px-4 py-3 text-[15px]">
                  {item.issuer && (
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-bold text-teal">الجهة:</dt>
                      <dd className="m-0 text-ink">{item.issuer}</dd>
                    </div>
                  )}
                  {item.dateLabel && (
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-bold text-teal">التاريخ:</dt>
                      <dd className="m-0 text-ink">{item.dateLabel}</dd>
                    </div>
                  )}
                </dl>
              )}

              {item.description && (
                <p className="whitespace-pre-line leading-loose text-muted">
                  {item.description}
                </p>
              )}

              <a
                href={item.original}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-btn px-5 py-2.5 font-bold text-btn no-underline hover:bg-btn hover:text-btn-ink ${focusGold}`}
              >
                فتح الصورة بالحجم الكامل
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                </svg>
              </a>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
