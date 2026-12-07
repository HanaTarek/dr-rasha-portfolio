import type { CertificateCategory } from "@/lib/certificate-meta";

const PATHS: Record<CertificateCategory, React.ReactNode> = {
  // document with lines
  appointment: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  // award ribbon
  appreciation: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14 7 21l5-3 5 3-1.5-7" />
    </>
  ),
  // graduation cap
  course: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
    </>
  ),
  // people
  membership: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c2 .8 3.5 2.7 3.5 5.2" />
    </>
  ),
  // bookmark
  other: <path d="M6 3h12v18l-6-4-6 4z" />,
};

export default function CategoryIcon({
  category,
  size = 15,
}: {
  category: CertificateCategory;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[category]}
    </svg>
  );
}
