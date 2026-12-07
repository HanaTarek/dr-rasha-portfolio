// src/lib/certificate-meta.ts
// Pure module (no server-only imports) so client components and the Sanity schema can use it.

export type CertificateCategory =
  | "appointment"
  | "appreciation"
  | "course"
  | "membership"
  | "other";

export const CATEGORY_ORDER: CertificateCategory[] = [
  "appointment",
  "appreciation",
  "course",
  "membership",
  "other",
];

export const CATEGORY_META: Record<CertificateCategory, { label: string }> = {
  appointment: { label: "قرارات وتكليفات" },
  appreciation: { label: "شهادات تقدير" },
  course: { label: "دورات تدريبية" },
  membership: { label: "عضويات ولجان" },
  other: { label: "أخرى" },
};

export const isCategory = (v: unknown): v is CertificateCategory =>
  typeof v === "string" && v in CATEGORY_META;

/** One image of a certificate (a certificate can have several pages / sides). */
export type CertificatePage = {
  alt: string;
  width: number;
  height: number;
  thumb: { src: string; srcSet: string };
  full: { src: string; srcSet: string };
  /** untouched original file, for "open full size" */
  original: string;
};

/** What the client components receive: plain strings only, URLs already built on the server. */
export type CertificateView = {
  id: string;
  title: string;
  category: CertificateCategory;
  issuer?: string;
  /** already formatted, e.g. "22 أكتوبر 2026" */
  dateLabel?: string;
  description?: string;
  /** at least one; the first is the cover shown on the card */
  pages: CertificatePage[];
};

/** "2026-10-22" -> "22 أكتوبر 2026" (Arabic month names, Latin digits like the rest of the site) */
export function formatDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn-ca-gregory", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}
