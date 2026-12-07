import type { Metadata } from "next";
import { sanityFetch } from "@/lib/live";
import {
  CERTIFICATES_QUERY,
  toCertificateViews,
  type CertificateRaw,
} from "@/lib/Certificates";
import CertificatesGallery from "@/components/certificates/CertificatesGallery";

export const metadata: Metadata = {
  title: "الشهادات | أ.د. رشا محمد أشرف",
};

export default async function CertificatesPage() {
  const { data } = await sanityFetch({ query: CERTIFICATES_QUERY });
  const items = toCertificateViews((data ?? []) as unknown as CertificateRaw[]);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-8">
      <header className="mb-7 max-w-3xl">
        <h1 className="mb-2.5 text-[clamp(24px,3.4vw,34px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          الشهادات
        </h1>
        <p className="leading-loose text-muted">
          قرارات التكليف وشهادات التقدير والدورات التدريبية والعضويات. اضغط على
          أي شهادة لعرضها بالحجم الكامل مع تفاصيلها، ثم تصفّح بقية الشهادات من
          نفس النافذة.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-lg border border-s-4 border-line border-s-teal bg-surface p-5 text-muted">
          لا توجد شهادات بعد.
        </p>
      ) : (
        <CertificatesGallery items={items} />
      )}
    </main>
  );
}
