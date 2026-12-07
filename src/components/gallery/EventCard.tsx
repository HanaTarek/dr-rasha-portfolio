import { GALLERY_CATEGORY_META, type EventView } from "@/lib/gallery-meta";
import EventImage from "./EventImage";
import { CalendarIcon, CameraIcon } from "./Icons";

/*
 * The button inside the title is stretched over the whole card (one tab stop, whole card
 * clickable). content-visibility:auto skips rendering cards that are far off-screen.
 */
export default function EventCard({
  item,
  priority = false,
  onOpen,
}: {
  item: EventView;
  priority?: boolean;
  onOpen: () => void;
}) {
  const count = item.photos.length;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors [contain-intrinsic-size:auto_400px] [content-visibility:auto] hover:border-teal motion-reduce:transition-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
      <div className="relative">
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
        {count > 1 && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-0.5 text-[13px] font-bold text-white backdrop-blur">
            <CameraIcon />
            <span dir="ltr">{count}</span>
            <span className="sr-only">صور</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1.5 text-[13px] font-bold text-teal">
          {GALLERY_CATEGORY_META[item.category].label}
        </p>
        <h2 className="mb-3 flex-1 text-[17px] font-extrabold leading-[1.8] text-ink">
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="cursor-pointer text-start outline-none after:absolute after:inset-0 after:content-['']"
          >
            {item.title}
          </button>
        </h2>
        {item.dateLabel && (
          <p className="flex items-center gap-1.5 border-t border-line pt-3 text-[14px] text-muted">
            <CalendarIcon />
            {item.dateLabel}
          </p>
        )}
      </div>
    </article>
  );
}
