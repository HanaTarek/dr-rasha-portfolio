"use client";

import { useMemo, useState } from "react";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  type CertificateCategory,
  type CertificateView,
} from "@/lib/certificate-meta";
import CertificateCard from "./CertificateCard";
import CertificateLightbox from "./CertificateLightbox";

type Filter = "all" | CertificateCategory;

export default function CertificatesGallery({
  items,
}: {
  items: CertificateView[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<{ index: number; page: number } | null>(null);

  const tabs = useMemo(() => {
    const counts = new Map<CertificateCategory, number>();
    for (const i of items) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    return [
      { value: "all" as Filter, label: "الكل", count: items.length },
      ...CATEGORY_ORDER.filter((c) => counts.has(c)).map((c) => ({
        value: c as Filter,
        label: CATEGORY_META[c].label,
        count: counts.get(c)!,
      })),
    ];
  }, [items]);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  return (
    <>
      {/* only worth showing when there is more than one type */}
      {tabs.length > 2 && (
        <nav
          aria-label="تصفية الشهادات حسب النوع"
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
                      setOpen(null);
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

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, i) => (
          <li key={item.id}>
            <CertificateCard item={item} onOpen={() => setOpen({ index: i, page: 0 })} />
          </li>
        ))}
      </ul>

      <CertificateLightbox
        items={visible}
        open={open}
        onChange={(index, page) => setOpen({ index, page })}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
