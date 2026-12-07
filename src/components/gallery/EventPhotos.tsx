"use client";

import { useState } from "react";
import type { PhotoView } from "@/lib/gallery-meta";
import { isSlowConnection } from "@/lib/network";
import EventImage from "./EventImage";
import PhotoLightbox from "./PhotoLightbox";

const FIRST = 12;
const STEP = 12;

/*
 * Masonry made with plain CSS columns (no JS layout library). Every tile has its real
 * aspect ratio, so nothing moves while images load. Only the first 12 are in the DOM; the
 * rest are added on demand. Thumbnails are small (320-640px, quality ~58).
 */
export default function EventPhotos({
  photos,
  title,
}: {
  photos: PhotoView[];
  title: string;
}) {
  const [shown, setShown] = useState(FIRST);
  const [open, setOpen] = useState<{ index: number; slow: boolean } | null>(null);

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 lg:gap-4">
        {photos.slice(0, shown).map((p, i) => (
          <li key={i} className="mb-3 break-inside-avoid lg:mb-4">
            <button
              type="button"
              onClick={() => setOpen({ index: i, slow: isSlowConnection() })}
              aria-label={`عرض الصورة ${i + 1} من ${photos.length}`}
              className="group block w-full cursor-zoom-in overflow-hidden rounded-xl border border-line p-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <EventImage
                src={p.thumb.src}
                srcSet={p.thumb.srcSet}
                sizes="(min-width: 1024px) 380px, (min-width: 768px) 33vw, 50vw"
                alt={p.alt}
                lqip={p.lqip}
                width={p.width}
                height={p.height}
                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>

      {photos.length > shown && (
        <div className="mt-6 grid place-items-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + STEP)}
            className="cursor-pointer rounded-full border-2 border-btn px-7 py-2.5 font-bold text-btn hover:bg-btn hover:text-btn-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            عرض المزيد من الصور ({photos.length - shown})
          </button>
        </div>
      )}

      <PhotoLightbox
        photos={photos}
        index={open?.index ?? null}
        slow={open?.slow ?? false}
        title={title}
        onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
