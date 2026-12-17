"use client";

import { useEffect, useRef, useState } from "react";
import type { EventView } from "@/lib/gallery-meta";
import { CalendarIcon } from "./Icons";

const focusGold =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";
const roundBtn = `absolute z-10 grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-bg/90 text-ink backdrop-blur transition-colors hover:bg-teal hover:text-white motion-reduce:transition-none ${focusGold}`;

const icon = (d: string) => (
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
 * One photo with its loading and error states. While it downloads, a blurred thumbnail
 * and a spinner show. The parent gives it a key, so the state resets for every photo.
 */
function LightboxPhoto({
  photo,
  slow,
}: {
  photo: EventView["photos"][number];
  slow: boolean;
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
            src={photo.thumb}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-contain blur-lg"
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
        // a cached photo can be ready before onLoad is attached
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setStatus("loaded");
        }}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        src={slow ? photo.mid : photo.full.src}
        srcSet={slow ? undefined : photo.full.srcSet}
        sizes="(min-width: 1024px) 980px, 100vw"
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        decoding="async"
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 motion-reduce:transition-none ${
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
 * The event pop-up: the photos with arrows, then the sentence and the date. Nothing else.
 * Native <dialog> gives focus trapping and Esc. The page is RTL, so "next" is on the LEFT.
 * The picture area has a fixed height, so the arrows never move between tall and wide photos.
 */
export default function EventLightbox({
  event,
  index,
  slow,
  onIndex,
  onClose,
}: {
  event?: EventView;
  index: number;
  slow: boolean;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const touchX = useRef<number | null>(null);
  const isOpen = !!event;
  const photos = event?.photos ?? [];
  const n = photos.length;
  const i = Math.min(index, Math.max(0, n - 1));
  const photo = photos[i];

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

  // keep the current thumbnail in view
  useEffect(() => {
    strip.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [i, event?.id]);

  // preload the neighbours with the same srcSet as the visible image (not on slow networks)
  useEffect(() => {
    if (!event || slow || event.photos.length < 2) return;
    const len = event.photos.length;
    [(i + 1) % len, (i - 1 + len) % len].forEach((k) => {
      const img = new window.Image();
      img.sizes = "(min-width: 1024px) 980px, 100vw";
      img.srcset = event.photos[k].full.srcSet;
    });
  }, [event, i, slow]);

  const go = (d: 1 | -1) => {
    if (n > 1) onIndex((i + d + n) % n);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="event-title"
      onClose={onClose}
      onClick={(e) => {
        // a click on the dim backdrop reports the <dialog> itself as the target
        if (e.target === ref.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(e.key === "ArrowLeft" ? 1 : -1);
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(1000px,calc(100%-24px))] max-w-none overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/80"
    >
      {event && photo && (
        <>
          <div
            className="relative h-[min(52dvh,640px)] touch-pan-y overflow-hidden bg-bg sm:h-[min(66dvh,640px)]"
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
            <LightboxPhoto key={`${event.id}-${i}`} photo={photo} slow={slow} />

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className={`${roundBtn} left-3 top-3`}
            >
              {icon("M6 6l12 12M18 6 6 18")}
            </button>

            {n > 1 && (
              <>
                <span
                  dir="ltr"
                  aria-live="polite"
                  className="absolute right-3 top-4 rounded-full border border-line bg-bg/90 px-3 py-0.5 text-[13px] font-extrabold text-ink backdrop-blur"
                >
                  {i + 1} / {n}
                </span>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="الصورة السابقة"
                  className={`${roundBtn} right-3 top-1/2 -translate-y-1/2`}
                >
                  {icon("M9 6l6 6-6 6")}
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="الصورة التالية"
                  className={`${roundBtn} left-3 top-1/2 -translate-y-1/2`}
                >
                  {icon("M15 6l-6 6 6 6")}
                </button>
              </>
            )}
          </div>

          {n > 1 && (
            <ul
              ref={strip}
              className="flex gap-2 overflow-x-auto border-t border-line px-4 py-3 [justify-content:safe_center]"
            >
              {photos.map((p, k) => (
                <li key={k} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onIndex(k)}
                    aria-label={`عرض الصورة ${k + 1} من ${n}`}
                    aria-current={k === i ? "true" : undefined}
                    className={`block h-12 w-16 cursor-pointer overflow-hidden rounded-md border-2 ${focusGold} ${
                      k === i
                        ? "border-gold"
                        : "border-transparent opacity-55 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.thumb}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-line px-5 py-4 sm:px-6">
            <h2
              id="event-title"
              className="text-[18px] font-extrabold leading-[1.8] text-ink"
            >
              {event.title}
            </h2>
            {photo.caption && (
              <p className="text-[15px] text-muted">{photo.caption}</p>
            )}
            {event.dateLabel && (
              <p className="mt-1 flex items-center gap-1.5 text-[14px] font-bold text-teal">
                <CalendarIcon />
                {event.dateLabel}
              </p>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
