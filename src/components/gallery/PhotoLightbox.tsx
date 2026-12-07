"use client";

import { useEffect, useRef } from "react";
import type { PhotoView } from "@/lib/gallery-meta";

const focusGold =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";
const roundBtn = `grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur transition-colors hover:bg-white hover:text-black motion-reduce:transition-none ${focusGold}`;

const chevron = (d: string) => (
  <svg
    width="22"
    height="22"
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
 * Immersive viewer. Nothing here is downloaded until a photo is opened, and then only ONE
 * image (plus its two neighbours, and not even those on a slow connection / Data Saver,
 * where a smaller 900px version is used instead of the full one).
 * Page is RTL: "next" is on the LEFT, ArrowLeft goes forward.
 */
export default function PhotoLightbox({
  photos,
  index,
  slow,
  title,
  onIndex,
  onClose,
}: {
  photos: PhotoView[];
  index: number | null;
  slow: boolean;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const isOpen = index !== null;
  const n = photos.length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    el.style.overflow = "hidden";
    return () => {
      el.style.overflow = prev;
    };
  }, [isOpen]);

  // preload neighbours (skipped on slow connections)
  useEffect(() => {
    if (index === null || slow || n < 2) return;
    [(index + 1) % n, (index - 1 + n) % n].forEach((i) => {
      const img = new window.Image();
      img.src = photos[i].full.src;
    });
  }, [index, slow, n, photos]);

  const go = (d: 1 | -1) => {
    if (index === null || n < 2) return;
    onIndex((index + d + n) % n);
  };

  const photo = index !== null ? photos[index] : undefined;

  return (
    <dialog
      ref={ref}
      aria-label={`صور: ${title}`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(-1);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black/95 p-0 text-white open:block backdrop:bg-black"
    >
      {photo && index !== null && (
        <div className="flex h-full w-full flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span
              dir="ltr"
              className="rounded-full border border-white/25 px-3 py-0.5 text-[13px] font-extrabold"
            >
              {index + 1} / {n}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className={roundBtn}
            >
              <svg
                width="20"
                height="20"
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

          {/* stage: a tap on the empty area closes, a swipe changes the photo */}
          <div
            className="relative grid min-h-0 flex-1 place-items-center px-3"
            onClick={(e) => e.target === e.currentTarget && onClose()}
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            {/* the LQIP is the img's own background: visible until the real image paints */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={index}
              src={slow ? photo.mid : photo.full.src}
              srcSet={slow ? undefined : photo.full.srcSet}
              sizes="100vw"
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              decoding="async"
              style={
                photo.lqip
                  ? {
                      backgroundImage: `url("${photo.lqip}")`,
                      backgroundSize: "cover",
                    }
                  : undefined
              }
              className="block h-auto max-h-[calc(100dvh-170px)] w-auto max-w-full rounded-md object-contain"
            />

            {n > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="الصورة السابقة"
                  className={`${roundBtn} absolute right-3 top-1/2 -translate-y-1/2`}
                >
                  {chevron("M9 6l6 6-6 6")}
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="الصورة التالية"
                  className={`${roundBtn} absolute left-3 top-1/2 -translate-y-1/2`}
                >
                  {chevron("M15 6l-6 6 6 6")}
                </button>
              </>
            )}
          </div>

          <p className="min-h-[72px] px-6 py-4 text-center text-[15px] leading-relaxed text-white/85">
            {photo.caption ?? ""}
          </p>
        </div>
      )}
    </dialog>
  );
}
