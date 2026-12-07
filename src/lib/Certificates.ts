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
  image?: SanityImage;
  width?: number;
  height?: number;
};

export const CERTIFICATES_QUERY = `*[_type == "certificate" && defined(image.asset)] | order(order asc, date desc, _createdAt desc){
  _id, title, category, issuer, date, description, image,
  "width": image.asset->metadata.dimensions.width,
  "height": image.asset->metadata.dimensions.height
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
    .filter((c) => c.image?.asset)
    .map((c) => {
      const image = c.image as SanityImage;
      const category = stegaClean(c.category);
      return {
        id: c._id,
        title: c.title,
        category: isCategory(category) ? category : "other",
        issuer: c.issuer,
        dateLabel: formatDate(c.date ? stegaClean(c.date) : undefined),
        description: c.description,
        alt: `شهادة: ${stegaClean(c.title)}`,
        width: c.width ?? 1200,
        height: c.height ?? 900,
        thumb: srcs(image, [480, 720, 960]),
        full: srcs(image, [1000, 1600, 2200]),
        original: urlFor(image).url(),
      };
    });
}
