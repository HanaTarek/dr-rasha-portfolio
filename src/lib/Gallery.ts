import { stegaClean } from "next-sanity";
import { urlFor } from "./sanity";
import type { SanityImage } from "./types";
import { formatDate } from "./certificate-meta";
import {
  isGalleryCategory,
  type CoverView,
  type EventDetailView,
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
  title: string;
  slug: string;
  date?: string;
  location?: string;
  category?: string | null;
  featured?: boolean;
  summary?: string;
  description?: string;
  role?: string;
  highlights?: string[];
  photoCount?: number;
  cover?: RawImage;
  photos?: RawImage[];
};

const IMG = `..., "lqip": asset->metadata.lqip, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height`;

const ORDER = `order(order asc, date desc, _createdAt desc)`;

// List page: only covers + counts, never the photos themselves (keeps the payload tiny)
export const GALLERY_LIST_QUERY = `*[_type == "galleryEvent" && defined(slug.current) && defined(cover.asset)] | ${ORDER}{
  _id, title, "slug": slug.current, date, location, category, featured, summary,
  "photoCount": count(photos[defined(asset)]),
  "cover": cover{ ${IMG} }
}`;

export const GALLERY_TITLE_QUERY = `*[_type == "galleryEvent" && slug.current == $slug][0]{
  title, summary, "cover": cover{ ... }
}`;

export const GALLERY_EVENT_QUERY = `{
  "event": *[_type == "galleryEvent" && slug.current == $slug][0]{
    _id, title, "slug": slug.current, date, location, category, featured, summary,
    description, role, highlights,
    "photoCount": count(photos[defined(asset)]),
    "cover": cover{ ${IMG} },
    "photos": photos[defined(asset)]{ ${IMG} }
  },
  "all": *[_type == "galleryEvent" && defined(slug.current)] | ${ORDER}{ "slug": slug.current, title }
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
  if (ratio) b = b.height(Math.round(w / ratio)).fit("crop");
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
  feature: set(img, [640, 960, 1280], 64, 16 / 10),
  hero: set(img, [640, 1000, 1400, 1800], 66, 16 / 9),
});

const toPhoto = (img: RawImage, title: string, i: number, n: number): PhotoView => {
  const { width, height } = dims(img);
  const caption = img.caption ? img.caption : undefined;
  return {
    alt: caption ? stegaClean(caption) : `${stegaClean(title)} – صورة ${i + 1} من ${n}`,
    caption,
    width,
    height,
    lqip: img.lqip,
    thumb: set(img, [320, 480, 640], 58),
    mid: build(img, 900, 60),
    full: set(img, [1000, 1400, 2000], 72),
  };
};

const toCategory = (c?: string | null) => {
  const v = stegaClean(c);
  return isGalleryCategory(v) ? v : "other";
};

export function toEventView(r: EventRaw): EventView {
  return {
    id: r._id,
    slug: stegaClean(r.slug),
    title: r.title,
    category: toCategory(r.category),
    dateLabel: formatDate(r.date ? stegaClean(r.date) : undefined),
    location: r.location,
    summary: r.summary,
    featured: !!r.featured,
    photoCount: r.photoCount ?? 0,
    cover: toCover(r.cover as RawImage, r.title),
  };
}

export function toEventDetail(
  r: EventRaw,
  all: { slug: string; title: string }[],
): EventDetailView {
  const photos = (r.photos ?? []).filter((p) => p.asset);
  const slugs = all.map((a) => stegaClean(a.slug));
  const i = slugs.indexOf(stegaClean(r.slug));
  const prev = i > 0 ? all[i - 1] : undefined;
  const next = i >= 0 && i < all.length - 1 ? all[i + 1] : undefined;
  return {
    ...toEventView(r),
    description: r.description,
    role: r.role,
    highlights: r.highlights ?? [],
    photos: photos.map((p, k) => toPhoto(p, r.title, k, photos.length)),
    prev: prev && { slug: stegaClean(prev.slug), title: prev.title },
    next: next && { slug: stegaClean(next.slug), title: next.title },
  };
}

/** Open Graph image for link previews (small, only fetched by crawlers). */
export const ogImageUrl = (cover?: RawImage) =>
  cover?.asset
    ? urlFor(cover).width(1200).height(630).fit("crop").auto("format").quality(70).url()
    : undefined;
