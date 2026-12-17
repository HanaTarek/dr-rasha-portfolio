"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORY_META, type CertificateView } from "@/lib/certificate-meta";
import CategoryIcon from "./CategoryIcon";

const focusGold =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";

const navBtn = `absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-bg/90 text-ink backdrop-blur transition-colors hover:bg-teal hover:text-white motion-reduce:transition-none ${focusGold}`;

const chevron = (d: string, size = 20) => (
  <svg
    width={size}
    height={size}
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
 * One image with its loading and error states. While it downloads, a blurred thumbnail
 * and a spinner show. The parent gives it a key, so the state resets for every image.
 */
function LightboxImage({
  page,
  maxHeight,
}: {
  page: CertificateView["pages"][number];
  maxHeight: string;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);

  return (
    <>
      {status === "loading" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page.thumb.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-contain p-4 blur-md"
          />
          <div
            role="status"
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <span className="size-12 animate-spin rounded-full border-4 border-line border-t-teal bg-bg/70 motion-reduce:animate-none" />
            <span className="sr-only">جارٍ تحميل الصورة</span>
          </div>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={attempt}
        // a cached image can be ready before onLoad is attached
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setStatus("loaded");
        }}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        src={page.full.src}
        srcSet={page.full.srcSet}
        sizes="(min-width: 1024px) 660px, 95vw"
        alt={page.alt}
        width={page.width}
        height={page.height}
        className={`block h-auto w-auto max-w-full rounded-md border border-line object-contain shadow-[0_6px_22px_rgba(13,42,92,0.18)] transition-opacity duration-300 motion-reduce:transition-none ${maxHeight} ${
          status === "loaded" ? "opacity-100" : "opacity-0"
        }`}
      />

      {status === "error" && (
        <div
          role="alert"
          className="absolute inset-0 grid place-content-center justify-items-center gap-3 px-16 text-center"
        >
          <p className="font-bold text-ink">تعذّر تحميل الصورة</p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setAttempt((a) => a + 1);
            }}
            className={`cursor-pointer rounded-full border-2 border-btn px-6 py-2 font-bold text-btn hover:bg-btn hover:text-btn-ink ${focusGold}`}
          >
            إعادة المحاولة
          </button>
        </div>
      )}
    </>
  );
}

/*
 * The "slideshow" lives here: a native <dialog> (focus trap, Esc, page behind it inert,
 * all for free) showing ONE image at full size next to the certificate's full description.
 *
 * Two separate sets of controls, so it is always clear what an arrow does:
 *  - arrows ON THE IMAGE (+ thumbnails, ← → keys, swipe): the images of THIS certificate only
 *    (they loop; they only exist when the certificate has more than one image);
 *  - arrows in the TOP BAR (+ ↑ ↓ / PageUp PageDown keys): previous / next CERTIFICATE.
 * The page is RTL, so "next" is on the LEFT and ArrowLeft moves forward.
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
  // images of THIS certificate only (loops)
  const step = (delta: 1 | -1) => {
    if (!open || pageCount < 2) return;
    onChange(open.index, (page + delta + pageCount) % pageCount);
  };

  // previous / next CERTIFICATE (loops), always starting at its first image
  const jump = (delta: 1 | -1) => {
    if (!open || count < 2) return;
    onChange((open.index + delta + count) % count, 0);
  };

  // warm the cache for the neighbouring images so flipping feels instant
  useEffect(() => {
    if (!open || !item) return;
    const next: CertificateView["pages"] = [];
    if (pageCount > 1) {
      next.push(item.pages[(page + 1) % pageCount]);
      next.push(item.pages[(page - 1 + pageCount) % pageCount]);
    }
    if (count > 1) {
      next.push(items[(open.index + 1) % count].pages[0]);
      next.push(items[(open.index - 1 + count) % count].pages[0]);
    }
    // same srcSet and sizes as the visible image, so the browser picks the same file
    next.forEach((p) => {
      const img = new window.Image();
      img.sizes = "(min-width: 1024px) 660px, 95vw";
      img.srcset = p.full.srcSet;
    });
  }, [open, item, page, pageCount, count, items]);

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
        // ← → : images of this certificate (or, if it has only one, the certificates)
        // ↑ ↓ / PageUp PageDown : certificates
        const act = (fn: () => void) => {
          e.preventDefault();
          fn();
        };
        if (e.key === "ArrowLeft")
          act(() => (pageCount > 1 ? step(1) : jump(1)));
        else if (e.key === "ArrowRight")
          act(() => (pageCount > 1 ? step(-1) : jump(-1)));
        else if (e.key === "ArrowDown" || e.key === "PageDown")
          act(() => jump(1));
        else if (e.key === "ArrowUp" || e.key === "PageUp") act(() => jump(-1));
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(1100px,calc(100%-24px))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink open:flex open:flex-col backdrop:bg-black/80"
    >
      {item && current && open && (
        <>
          {/* top bar: category on the start side; certificate arrows + close on the end side */}
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <span className="inline-flex min-w-0 items-center gap-2 text-[15px] font-bold text-muted">
              <span className="text-teal">
                <CategoryIcon category={item.category} />
              </span>
              <span className="truncate">
                {CATEGORY_META[item.category].label}
              </span>
            </span>

            <div className="flex shrink-0 items-center gap-2">
              {count > 1 && (
                <div
                  role="group"
                  aria-label="التنقل بين الشهادات"
                  className="flex items-center gap-1 rounded-full border border-line bg-bg p-1"
                >
                  <button
                    type="button"
                    onClick={() => jump(-1)}
                    aria-label="الشهادة السابقة"
                    title="الشهادة السابقة"
                    className={`grid size-8 cursor-pointer place-items-center rounded-full text-teal hover:bg-teal hover:text-white ${focusGold}`}
                  >
                    {chevron("M9 6l6 6-6 6", 18)}
                  </button>
                  <span className="px-1 text-[13px] font-bold text-muted">
                    <span className="max-[480px]:hidden">شهادة </span>
                    <span dir="ltr" className="font-extrabold text-ink">
                      {open.index + 1} / {count}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => jump(1)}
                    aria-label="الشهادة التالية"
                    title="الشهادة التالية"
                    className={`grid size-8 cursor-pointer place-items-center rounded-full text-teal hover:bg-teal hover:text-white ${focusGold}`}
                  >
                    {chevron("M15 6l-6 6 6 6", 18)}
                  </button>
                </div>
              )}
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
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[3fr_2fr] lg:overflow-hidden">
            {/* image area */}
            <div className="flex flex-col bg-bg lg:min-h-0">
              <div
                className="relative grid min-h-[40dvh] flex-1 place-items-center overflow-hidden p-4"
                onTouchStart={(e) => {
                  touchX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const dx = e.changedTouches[0].clientX - touchX.current;
                  touchX.current = null;
                  // RTL: swiping left = next
                  if (Math.abs(dx) > 50) {
                    const d = dx < 0 ? 1 : -1;
                    if (pageCount > 1) step(d);
                    else jump(d);
                  }
                }}
              >
                <LightboxImage
                  key={`${item.id}-${page}`}
                  page={current}
                  maxHeight={
                    pageCount > 1
                      ? "max-h-[38dvh] lg:max-h-[calc(100dvh-190px)]"
                      : "max-h-[44dvh] lg:max-h-[calc(100dvh-112px)]"
                  }
                />

                {pageCount > 1 && (
                  <span
                    dir="ltr"
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-line bg-bg/90 px-3 py-0.5 text-[13px] font-extrabold text-ink backdrop-blur"
                  >
                    {page + 1} / {pageCount}
                  </span>
                )}

                {pageCount > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="الصورة السابقة في هذه الشهادة"
                      className={`${navBtn} right-3`}
                    >
                      {chevron("M9 6l6 6-6 6")}
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="الصورة التالية في هذه الشهادة"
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
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
