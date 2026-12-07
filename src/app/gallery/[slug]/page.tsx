import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";
import { sanityFetch } from "@/lib/live";
import {
  GALLERY_EVENT_QUERY,
  GALLERY_TITLE_QUERY,
  ogImageUrl,
  toEventDetail,
  type EventRaw,
} from "@/lib/Gallery";
import { GALLERY_CATEGORY_META } from "@/lib/gallery-meta";
import EventImage from "@/components/gallery/EventImage";
import EventPhotos from "@/components/gallery/EventPhotos";
import {
  ArrowIcon,
  CalendarIcon,
  CameraIcon,
  MicIcon,
  PinIcon,
} from "@/components/gallery/Icons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await sanityFetch({ query: GALLERY_TITLE_QUERY, params: { slug } });
  const e = data as { title?: string; summary?: string; cover?: EventRaw["cover"] } | null;
  if (!e?.title) return { title: "معرض الفعاليات | أ.د. رشا محمد أشرف" };
  const og = ogImageUrl(e.cover);
  return {
    title: `${stegaClean(e.title)} | أ.د. رشا محمد أشرف`,
    description: e.summary ? stegaClean(e.summary) : undefined,
    openGraph: og ? { images: [og] } : undefined,
  };
}

const h2 =
  "mb-4 text-[22px] font-extrabold text-ink after:mt-1.5 after:block after:h-1 after:w-10 after:rounded-sm after:bg-gold after:content-['']";

export default async function GalleryEventPage({ params }: Props) {
  const { slug } = await params;
  const { data } = await sanityFetch({ query: GALLERY_EVENT_QUERY, params: { slug } });
  const { event, all } = (data ?? {}) as {
    event?: EventRaw | null;
    all?: { slug: string; title: string }[];
  };
  if (!event) notFound();

  const e = toEventDetail(event, all ?? []);
  const meta = [
    e.dateLabel && { icon: <CalendarIcon />, label: "التاريخ", value: e.dateLabel },
    e.location && { icon: <PinIcon />, label: "المكان", value: e.location },
    e.role && { icon: <MicIcon />, label: "المشاركة", value: e.role },
    e.photos.length > 0 && {
      icon: <CameraIcon />,
      label: "الصور",
      value: `${e.photos.length} صورة`,
    },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string }[];

  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 pb-14 pt-8">
      <p className="mb-4 text-[15px]">
        <Link href="/gallery" className="font-bold text-teal">
          العودة إلى المعرض
        </Link>
      </p>

      <article>
        <EventImage
          src={e.cover.hero.src}
          srcSet={e.cover.hero.srcSet}
          sizes="(min-width: 1100px) 1060px, 100vw"
          alt={e.cover.alt}
          lqip={e.cover.lqip}
          width={1800}
          height={1012}
          priority
          className="aspect-[4/3] rounded-3xl border border-line sm:aspect-[16/9]"
        />

        <header className="mx-auto mt-7 max-w-3xl">
          <p className="mb-2 text-[14px] font-extrabold text-teal">
            {GALLERY_CATEGORY_META[e.category].label}
          </p>
          <h1 className="mb-5 text-[clamp(26px,3.6vw,38px)] font-extrabold leading-snug text-ink">
            {e.title}
          </h1>

          {meta.length > 0 && (
            <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
              {meta.map((m) => (
                <div key={m.label} className="flex items-center gap-3 bg-surface px-4 py-3">
                  <span className="text-teal">{m.icon}</span>
                  <div>
                    <dt className="text-[12px] font-bold text-muted">{m.label}</dt>
                    <dd className="m-0 text-[15px] font-semibold text-ink">{m.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </header>

        {(e.description || e.highlights.length > 0) && (
          <section className="mx-auto mt-9 max-w-3xl" aria-labelledby="about">
            <h2 id="about" className={h2}>
              عن الفعالية
            </h2>
            {e.description && (
              <p className="whitespace-pre-line leading-[2] text-muted">{e.description}</p>
            )}
            {e.highlights.length > 0 && (
              <ul className="mt-5 grid gap-2.5">
                {e.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-s-4 border-line border-s-teal bg-surface px-4 py-3 leading-relaxed text-ink"
                  >
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {e.photos.length > 0 && (
          <section className="mt-12" aria-labelledby="photos">
            <h2 id="photos" className={h2}>
              صور الفعالية
            </h2>
            <EventPhotos photos={e.photos} title={stegaClean(e.title)} />
          </section>
        )}
      </article>

      {(e.prev || e.next) && (
        <nav
          aria-label="التنقل بين الفعاليات"
          className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
        >
          {e.prev ? (
            <Link
              href={`/gallery/${e.prev.slug}`}
              className="group rounded-xl border border-line bg-surface p-4 no-underline hover:border-teal"
            >
              <span className="mb-1 block text-[13px] font-bold text-muted">الفعالية السابقة</span>
              <span className="font-extrabold text-ink">{e.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {e.next && (
            <Link
              href={`/gallery/${e.next.slug}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 no-underline hover:border-teal"
            >
              <span>
                <span className="mb-1 block text-[13px] font-bold text-muted">الفعالية التالية</span>
                <span className="font-extrabold text-ink">{e.next.title}</span>
              </span>
              <span className="text-teal">
                <ArrowIcon />
              </span>
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
