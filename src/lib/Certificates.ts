import { stegaClean } from "next-sanity";
import { urlFor } from "./sanity";
import type { SanityImage } from "./types";
import {
  formatDate,
  isCategory,
  type CertificateView,
} from "./certificate-meta";

export type CertificateRaw = {
  _id: string;
  title: string;
  category?: string | null;
  issuer?: string;
  date?: string;
  description?: string;
  images?: (SanityImage & { width?: number; height?: number })[];
};

// `coalesce` keeps any certificate saved with the old single `image` field working.
export const CERTIFICATES_QUERY = `*[_type == "certificate" && (defined(images[0].asset) || defined(image.asset))] | order(order asc, date desc, _createdAt desc){
  _id, title, category, issuer, date, description,
  "images": coalesce(images, [image])[defined(asset)]{
    ...,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height
  }
}`;

const srcs = (image: SanityImage, widths: [number, number, number]) => {
  const u = (w: number) => urlFor(image).width(w).auto("format").url();
  return {
    src: u(widths[1]),
    srcSet: widths.map((w) => `${u(w)} ${w}w`).join(", "),
  };
};

/** Runs on the server: cleans stega, formats the date and builds every image URL. */
export function toCertificateViews(raw: CertificateRaw[]): CertificateView[] {
  return raw
    .filter((c) => c.images?.some((img) => img.asset))
    .map((c) => {
      const category = stegaClean(c.category);
      const images = c.images!.filter((img) => img.asset);
      const title = stegaClean(c.title);
      return {
        id: c._id,
        title: c.title,
        category: isCategory(category) ? category : "other",
        issuer: c.issuer,
        dateLabel: formatDate(c.date ? stegaClean(c.date) : undefined),
        description: c.description,
        pages: images.map((img, i) => ({
          alt:
            images.length > 1
              ? `شهادة: ${title} – صفحة ${i + 1} من ${images.length}`
              : `شهادة: ${title}`,
          width: img.width ?? 1200,
          height: img.height ?? 900,
          thumb: srcs(img, [480, 720, 960]),
          full: srcs(img, [1000, 1600, 2200]),
          original: urlFor(img).url(),
        })),
      };
    });
}
