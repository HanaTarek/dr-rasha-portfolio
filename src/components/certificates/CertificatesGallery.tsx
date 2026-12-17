"use client";

import { useState } from "react";
import type { CertificateView } from "@/lib/certificate-meta";
import CertificateCard from "./CertificateCard";
import CertificateLightbox from "./CertificateLightbox";

export default function CertificatesGallery({
  items,
}: {
  items: CertificateView[];
}) {
  const [open, setOpen] = useState<{ index: number; page: number } | null>(
    null,
  );

  return (
    <>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <li key={item.id}>
            <CertificateCard
              item={item}
              onOpen={() => setOpen({ index: i, page: 0 })}
            />
          </li>
        ))}
      </ul>

      <CertificateLightbox
        items={items}
        open={open}
        onChange={(index, page) => setOpen({ index, page })}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
