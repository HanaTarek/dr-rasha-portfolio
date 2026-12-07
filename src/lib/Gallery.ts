import { stegaClean } from "next-sanity";
import { urlFor } from "./sanity";
import type { SanityImage } from "./types";
import { formatDate } from "./certificate-meta";
import {
  isGalleryCategory,
  type CoverView,
  type EventView,
  type PhotoView,
} from "./gallery-meta";

type RawImage = SanityImage & {
  caption?: string;
  lqip?: string;
  width?: number;
  height?: number;
};

export type EventRaw = {
  _id: string;
  title?: string;
  date?: string;
  category?: string | null;
  cover?: RawImage;
  photos?: RawImage[] | null;
};

const IMG = `..., "lqip": asset->metadata.lqip, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height`;

export const GALLERY_LIST_QUERY = `*[_type == "galleryEvent" && defined(cover.asset)] | order(order asc, date desc, _createdAt desc){
  _id, title, date, category,
  "cover": cover{ ${IMG} },
  "photos": photos[defined(asset)]{ ${IMG} }
}`;

// ---------- image helpers (server) ----------

/** Real size of the image after the editor's crop (asset metadata is the uncropped original). */
const dims = (img: RawImage) => {
  const w = img.width ?? 1600;
  const h = img.height ?? 1067;
  const c = img.crop;
  return {
    width: Math.max(1, Math.round(w * (1 - (c?.left ?? 0) - (c?.right ?? 0)))),
    height: Math.max(1, Math.round(h * (1 - (c?.top ?? 0) - (c?.bottom ?? 0)))),
  };
};

/** WebP/AVIF automatically, a fixed quality, optional exact crop that follows the hotspot. */
const build = (img: RawImage, w: number, q: number, ratio?: number) => {
  let b = urlFor(img).width(w).auto("format").quality(q);
  b = ratio ? b.height(Math.round(w / ratio)).fit("crop") : b.fit("max");
  return b.url();
};

const set = (img: RawImage, widths: number[], q: number, ratio?: number) => ({
  src: build(img, widths[Math.floor(widths.length / 2)], q, ratio),
  srcSet: widths.map((w) => `${build(img, w, q, ratio)} ${w}w`).join(", "),
});

const toCover = (img: RawImage, title: string): CoverView => ({
  alt: stegaClean(title),
  lqip: img.lqip,
  // small + quality 60: the grid is made of these, so it stays light on slow networks
  card: set(img, [360, 540, 720], 60, 4 / 3),
});

const toPhoto = (img: RawImage, title: string, i: number, n: number): PhotoView => {
  const caption = img.caption || undefined;
  return {
    alt: caption ? stegaClean(caption) : `${stegaClean(title)} – صورة ${i + 1} من ${n}`,
    caption,
    ...dims(img),
    thumb: build(img, 160, 55, 4 / 3),
    mid: build(img, 900, 60),
    full: set(img, [800, 1200, 1800], 72),
  };
};

export function toEventView(r: EventRaw): EventView {
  const title = r.title ?? "";
  const category = stegaClean(r.category);
  const cover = r.cover as RawImage;
  const photos = (r.photos ?? []).filter((p) => p.asset);
  // The cover is the first picture of the pop-up. If it was also uploaded inside
  // "صور الفعالية", that copy is used (it may carry a caption) and is not repeated.
  const same = (p: RawImage) => p.asset?._ref === cover.asset?._ref;
  const slides = [photos.find(same) ?? cover, ...photos.filter((p) => !same(p))];

  return {
    id: r._id,
    title,
    category: isGalleryCategory(category) ? category : "other",
    dateLabel: formatDate(r.date ? stegaClean(r.date) : undefined),
    cover: toCover(cover, title),
    photos: slides.map((p, i) => toPhoto(p, title, i, slides.length)),
  };
}
