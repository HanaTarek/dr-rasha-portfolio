// src/lib/gallery-meta.ts
// Pure module (no server-only imports): usable from client components and the Sanity schema.

export type GalleryCategory =
  | "conference"
  | "workshop"
  | "ceremony"
  | "meeting"
  | "other";

export const GALLERY_CATEGORY_ORDER: GalleryCategory[] = [
  "conference",
  "workshop",
  "ceremony",
  "meeting",
  "other",
];

export const GALLERY_CATEGORY_META: Record<GalleryCategory, { label: string }> = {
  conference: { label: "مؤتمرات وندوات" },
  workshop: { label: "ورش ودورات" },
  ceremony: { label: "تكريمات" },
  meeting: { label: "لقاءات وزيارات" },
  other: { label: "فعاليات أخرى" },
};

export const isGalleryCategory = (v: unknown): v is GalleryCategory =>
  typeof v === "string" && v in GALLERY_CATEGORY_META;

type Src = { src: string; srcSet: string };

/** Event cover, already cropped on Sanity's side (honouring the hotspot) for each use. */
export type CoverView = {
  alt: string;
  lqip?: string;
  /** 4:3 crop, small: grid cards */
  card: Src;
  /** 16:10 crop: the featured event */
  feature: Src;
  /** 16:9 crop: top of the event page */
  hero: Src;
};

export type EventView = {
  id: string;
  slug: string;
  title: string;
  category: GalleryCategory;
  dateLabel?: string;
  location?: string;
  summary?: string;
  featured: boolean;
  photoCount: number;
  cover: CoverView;
};

export type PhotoView = {
  alt: string;
  caption?: string;
  /** real (crop-aware) size, so the layout never jumps while images load */
  width: number;
  height: number;
  /** a ~1 KB blurred preview shown instantly while the real image downloads */
  lqip?: string;
  thumb: Src;
  /** used instead of `full` on slow connections / Data Saver */
  mid: string;
  full: Src;
};

export type EventDetailView = EventView & {
  description?: string;
  role?: string;
  highlights: string[];
  photos: PhotoView[];
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
};
