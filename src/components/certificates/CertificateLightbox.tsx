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

const chevron = (d: string) => (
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
    <path d={d} />
  </svg>
);

/*
 * The "slideshow" lives here: a native <dialog> (focus trap, Esc, page behind it inert,
 * all for free) showing ONE image at full size next to the certificate's full description.
 *
 * A certificate can have several images (pages / sides). The image arrows, the ← → keys and
 * a swipe walk through every image: the pages of this certificate first, then on to the next
 * certificate. A thumbnail strip jumps straight to a page, and "السابقة / التالية" in the
 * details panel jump between certificates. The page is RTL, so "next" is on the LEFT and
 * ArrowLeft moves forward.
 */
export default function CertificateLightbox({
  items,
  open,
  onChange,
  onClose,
}: {
  items: CertificateView[];
  open: { index: number; page: number } | null;
  onChange: (index: number, page: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const isOpen = open !== null;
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

  const item = open ? items[open.index] : undefined;
  const page = item ? Math.min(open!.page, item.pages.length - 1) : 0;
  const pageCount = item?.pages.length ?? 0;
  const totalImages = items.reduce((n, c) => n + c.pages.length, 0);

  // step one image forward / back, crossing certificates at the ends
  const step = (delta: 1 | -1) => {
    if (!open || !item || totalImages < 2) return;
    const next = page + delta;
    if (next >= 0 && next < pageCount) return onChange(open.index, next);
    const ci = (open.index + delta + count) % count;
    onChange(ci, delta === 1 ? 0 : items[ci].pages.length - 1);
  };

  // jump to the first page of the previous / next certificate
  const jump = (delta: 1 | -1) => {
    if (!open || count < 2) return;
    onChange((open.index + delta + count) % count, 0);
  };

  // warm the cache for the neighbouring images so flipping feels instant
  useEffect(() => {
    if (!open || !item || totalImages < 2) return;
    const nextI =
      page + 1 < pageCount ? [open.index, page + 1] : [(open.index + 1) % count, 0];
    const prevI =
      page > 0
        ? [open.index, page - 1]
        : [
            (open.index - 1 + count) % count,
            items[(open.index - 1 + count) % count].pages.length - 1,
          ];
    [nextI, prevI].forEach(([ci, pi]) => {
      const img = new window.Image();
      img.src = items[ci].pages[pi].full.src;
    });
  }, [open, item, page, pageCount, count, items, totalImages]);

  const current = item?.pages[page];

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
          step(1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          step(-1);
        }
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(1100px,calc(100%-24px))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink open:flex open:flex-col backdrop:bg-black/80"
    >
      {item && current && open && (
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
                  {open.index + 1} / {count}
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
            {/* image area */}
            <div className="flex flex-col bg-bg lg:min-h-0">
              <div
                className="relative grid flex-1 place-items-center p-4"
                onTouchStart={(e) => {
                  touchX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const dx = e.changedTouches[0].clientX - touchX.current;
                  touchX.current = null;
                  // RTL: swiping left = next
                  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`${item.id}-${page}`}
                  src={current.full.src}
                  srcSet={current.full.srcSet}
                  sizes="(min-width: 1024px) 660px, 95vw"
                  alt={current.alt}
                  width={current.width}
                  height={current.height}
                  className={`block h-auto w-auto max-w-full rounded-md border border-line object-contain shadow-[0_6px_22px_rgba(13,42,92,0.18)] ${
                    pageCount > 1
                      ? "max-h-[38dvh] lg:max-h-[calc(100dvh-190px)]"
                      : "max-h-[44dvh] lg:max-h-[calc(100dvh-112px)]"
                  }`}
                />

                {pageCount > 1 && (
                  <span
                    dir="ltr"
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-line bg-bg/90 px-3 py-0.5 text-[13px] font-extrabold text-ink backdrop-blur"
                  >
                    {page + 1} / {pageCount}
                  </span>
                )}

                {totalImages > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="الصورة السابقة"
                      className={`${navBtn} right-3`}
                    >
                      {chevron("M9 6l6 6-6 6")}
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="الصورة التالية"
                      className={`${navBtn} left-3`}
                    >
                      {chevron("M15 6l-6 6 6 6")}
                    </button>
                  </>
                )}
              </div>

              {/* thumbnails: only when this certificate has more than one image */}
              {pageCount > 1 && (
                <ul className="flex justify-center gap-2 overflow-x-auto border-t border-line px-4 py-2.5">
                  {item.pages.map((p, i) => (
                    <li key={i} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onChange(open.index, i)}
                        aria-label={`عرض الصورة ${i + 1} من ${pageCount}`}
                        aria-current={i === page ? "true" : undefined}
                        className={`block h-12 w-16 cursor-pointer overflow-hidden rounded-md border-2 bg-surface p-0.5 ${focusGold} ${
                          i === page
                            ? "border-teal"
                            : "border-line opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.thumb.src}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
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
                href={current.original}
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

              {count > 1 && (
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4 text-[15px] font-bold">
                  <button
                    type="button"
                    onClick={() => jump(-1)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-teal hover:bg-bg ${focusGold}`}
                  >
                    الشهادة السابقة
                  </button>
                  <button
                    type="button"
                    onClick={() => jump(1)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-teal hover:bg-bg ${focusGold}`}
                  >
                    الشهادة التالية
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
