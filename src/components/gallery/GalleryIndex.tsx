"use client";

import { useMemo, useState } from "react";
import {
  GALLERY_CATEGORY_META,
  GALLERY_CATEGORY_ORDER,
  type EventView,
  type GalleryCategory,
} from "@/lib/gallery-meta";
import EventCard from "./EventCard";
import FeaturedEvent from "./FeaturedEvent";

type Filter = "all" | GalleryCategory;
const PAGE = 9;

/*
 * The server sends only covers (no photos). Here: category filter + "show more", so even a
 * long list never renders more than 9 cards at first; the rest are added on demand.
 */
export default function GalleryIndex({ items }: { items: EventView[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(PAGE);

  const featured = filter === "all" ? items.find((i) => i.featured) : undefined;

  const tabs = useMemo(() => {
    const counts = new Map<GalleryCategory, number>();
    for (const i of items) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    return [
      { value: "all" as Filter, label: "الكل", count: items.length },
      ...GALLERY_CATEGORY_ORDER.filter((c) => counts.has(c)).map((c) => ({
        value: c as Filter,
        label: GALLERY_CATEGORY_META[c].label,
        count: counts.get(c)!,
      })),
    ];
  }, [items]);

  const list = useMemo(
    () =>
      items.filter(
        (i) =>
          (filter === "all" || i.category === filter) && i.id !== featured?.id,
      ),
    [items, filter, featured],
  );

  return (
    <>
      {featured && (
        <div className="mb-9">
          <FeaturedEvent item={featured} />
        </div>
      )}

      {tabs.length > 2 && (
        <nav
          aria-label="تصفية الفعاليات حسب النوع"
          className="mb-6 overflow-x-auto pb-1"
        >
          <ul className="inline-flex gap-1.5 rounded-2xl border border-line bg-surface p-1.5">
            {tabs.map((t) => {
              const active = t.value === filter;
              return (
                <li key={t.value}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFilter(t.value);
                      setShown(PAGE);
                    }}
                    className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[15px] font-bold transition-colors motion-reduce:transition-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                      active ? "bg-teal text-white" : "text-ink hover:bg-bg"
                    }`}
                  >
                    {t.label}
                    <span
                      className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[13px] font-extrabold ${
                        active
                          ? "bg-white/20 text-white"
                          : "border border-line bg-bg text-teal"
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {list.length > 0 && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.slice(0, shown).map((item, i) => (
            <li key={item.id}>
              {/* only the first card is above the fold when there is no featured event */}
              <EventCard item={item} priority={!featured && i === 0} />
            </li>
          ))}
        </ul>
      )}

      {list.length > shown && (
        <div className="mt-8 grid place-items-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="cursor-pointer rounded-full border-2 border-btn px-7 py-2.5 font-bold text-btn hover:bg-btn hover:text-btn-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            عرض المزيد ({list.length - shown})
          </button>
        </div>
      )}
    </>
  );
}
