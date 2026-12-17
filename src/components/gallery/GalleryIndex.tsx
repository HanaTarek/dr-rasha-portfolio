"use client";

import { useState } from "react";
import type { EventView } from "@/lib/gallery-meta";
import EventCard from "./EventCard";
import EventLightbox from "./EventLightbox";
import { isSlowConnection } from "@/lib/network";

const PAGE = 9;

/*
 * "Show more", so a long list never renders more than 9 cards at first.
 * A card opens the pop-up; photos are only downloaded once it is open.
 */
export default function GalleryIndex({ items }: { items: EventView[] }) {
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<{
    id: string;
    index: number;
    slow: boolean;
  } | null>(null);
  // looked up by id, so a live update from Sanity never swaps the open event
  const openEvent = items.find((i) => i.id === open?.id);

  return (
    <>
      {items.length > 0 && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, shown).map((item, i) => (
            <li key={item.id}>
              <EventCard
                item={item}
                priority={i === 0}
                onOpen={() =>
                  setOpen({ id: item.id, index: 0, slow: isSlowConnection() })
                }
              />
            </li>
          ))}
        </ul>
      )}

      {items.length > shown && (
        <div className="mt-8 grid place-items-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="cursor-pointer rounded-full border-2 border-btn px-7 py-2.5 font-bold text-btn hover:bg-btn hover:text-btn-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            عرض المزيد ({items.length - shown})
          </button>
        </div>
      )}

      <EventLightbox
        event={openEvent}
        index={open?.index ?? 0}
        slow={open?.slow ?? false}
        onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
