import type { Metadata } from "next";
import { sanityFetch } from "@/lib/live";
import {
  GALLERY_LIST_QUERY,
  toEventView,
  type EventRaw,
} from "@/lib/Gallery";
import GalleryIndex from "@/components/gallery/GalleryIndex";

export const metadata: Metadata = {
  title: "معرض الفعاليات | أ.د. رشا محمد أشرف",
  description: "أبرز المؤتمرات والورش والتكريمات واللقاءات في مسيرة أ.د. رشا محمد أشرف.",
};

export default async function GalleryPage() {
  const { data } = await sanityFetch({ query: GALLERY_LIST_QUERY });
  const items = ((data ?? []) as unknown as EventRaw[]).map(toEventView);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-8">
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[14px] font-extrabold text-teal">المعرض</p>
        <h1 className="mb-2.5 text-[clamp(26px,3.6vw,38px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          أبرز الفعاليات
        </h1>
        <p className="leading-loose text-muted">
          لقطات من أهم المؤتمرات والورش والتكريمات واللقاءات. افتح أي فعالية
          لتعرف ما هي، وما كانت المشاركة فيها، ثم تصفّح صورها.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-lg border border-s-4 border-line border-s-teal bg-surface p-5 text-muted">
          لا توجد فعاليات بعد.
        </p>
      ) : (
        <GalleryIndex items={items} />
      )}
    </main>
  );
}
