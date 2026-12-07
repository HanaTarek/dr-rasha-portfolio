import Link from "next/link";
import {
  GALLERY_CATEGORY_META,
  type EventView,
} from "@/lib/gallery-meta";
import EventImage from "./EventImage";
import { ArrowIcon, CalendarIcon, CameraIcon, PinIcon } from "./Icons";

/* The one big, editorial card at the top of the gallery. */
export default function FeaturedEvent({ item }: { item: EventView }) {
  return (
    <article className="group relative grid overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-teal motion-reduce:transition-none lg:grid-cols-[1.3fr_1fr] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
      <EventImage
        src={item.cover.feature.src}
        srcSet={item.cover.feature.srcSet}
        sizes="(min-width: 1024px) 680px, 100vw"
        alt={item.cover.alt}
        lqip={item.cover.lqip}
        width={1280}
        height={800}
        priority
        imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
      />

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <p className="mb-3 flex items-center gap-3 text-[13px] font-extrabold text-teal">
          <span aria-hidden="true" className="h-1 w-10 rounded-sm bg-gold" />
          فعالية مميزة
        </p>
        <p className="mb-1 text-[14px] font-bold text-muted">
          {GALLERY_CATEGORY_META[item.category].label}
        </p>
        <h2 className="mb-3 text-[clamp(22px,3vw,32px)] font-extrabold leading-snug text-ink">
          {item.title}
        </h2>

        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-muted">
          {item.dateLabel && (
            <li className="flex items-center gap-1.5">
              <CalendarIcon />
              {item.dateLabel}
            </li>
          )}
          {item.location && (
            <li className="flex items-center gap-1.5">
              <PinIcon />
              {item.location}
            </li>
          )}
          {item.photoCount > 0 && (
            <li className="flex items-center gap-1.5">
              <CameraIcon />
              <span dir="ltr">{item.photoCount}</span> صورة
            </li>
          )}
        </ul>

        {item.summary && (
          <p className="mb-6 leading-loose text-muted">{item.summary}</p>
        )}

        <Link
          href={`/gallery/${item.slug}`}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-gold px-6 py-2.5 font-extrabold text-[#0d2a5c] no-underline outline-none after:absolute after:inset-0 after:content-['']"
        >
          استعرض الفعالية
          <ArrowIcon />
        </Link>
      </div>
    </article>
  );
}
