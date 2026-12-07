import Link from "next/link";
import { GALLERY_CATEGORY_META, type EventView } from "@/lib/gallery-meta";
import EventImage from "./EventImage";
import { ArrowIcon, CameraIcon, PinIcon } from "./Icons";

/*
 * Title is a Link stretched over the whole card (one tab stop, whole card clickable).
 * content-visibility:auto lets the browser skip rendering cards that are far off-screen.
 */
export default function EventCard({
  item,
  priority = false,
}: {
  item: EventView;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors [contain-intrinsic-size:auto_440px] [content-visibility:auto] hover:border-teal motion-reduce:transition-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
      <EventImage
        src={item.cover.card.src}
        srcSet={item.cover.card.srcSet}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw"
        alt={item.cover.alt}
        lqip={item.cover.lqip}
        width={720}
        height={540}
        priority={priority}
        imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />

      <div className="flex flex-1 flex-col p-4">
        <div className="flex-1 pb-4">
          <p className="mb-1.5 flex flex-wrap items-center gap-x-2 text-[13px] font-bold text-teal">
            {GALLERY_CATEGORY_META[item.category].label}
            {item.dateLabel && (
              <>
                <span aria-hidden="true" className="text-line">
                  |
                </span>
                <span className="font-semibold text-muted">
                  {item.dateLabel}
                </span>
              </>
            )}
          </p>

          <h2 className="text-[18px] font-extrabold leading-relaxed text-ink">
            <Link
              href={`/gallery/${item.slug}`}
              className="no-underline outline-none after:absolute after:inset-0 after:content-['']"
            >
              {item.title}
            </Link>
          </h2>

          {item.summary && (
            <p className="mt-1.5 line-clamp-2 text-[15px] leading-[1.8] text-muted">
              {item.summary}
            </p>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3 text-[14px] text-muted">
          <span className="flex min-w-0 items-center gap-3">
            {item.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <PinIcon />
                <span className="truncate">{item.location}</span>
              </span>
            )}
            {item.photoCount > 0 && (
              <span className="flex shrink-0 items-center gap-1.5">
                <CameraIcon />
                <span dir="ltr">{item.photoCount}</span>
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-bg text-teal transition-colors group-hover:bg-teal group-hover:text-white motion-reduce:transition-none"
          >
            <ArrowIcon />
          </span>
        </div>
      </div>
    </article>
  );
}
