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

/** Event cover, already cropped on Sanity's side (honouring the hotspot) for the grid. */
export type CoverView = {
  alt: string;
  lqip?: string;
  /** 4:3 crop, small: grid cards */
  card: Src;
};

export type PhotoView = {
  alt: string;
  caption?: string;
  width: number;
  height: number;
  /** tiny square for the thumbnail strip */
  thumb: string;
  /** used instead of `full` on slow connections / Data Saver */
  mid: string;
  full: Src;
};

export type EventView = {
  id: string;
  title: string;
  category: GalleryCategory;
  dateLabel?: string;
  cover: CoverView;
  /** cover first, then the event photos; shown in the pop-up */
  photos: PhotoView[];
};
