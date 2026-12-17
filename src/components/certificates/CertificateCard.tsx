import { useState } from "react";
import { CATEGORY_META, type CertificateView } from "@/lib/certificate-meta";
import CategoryIcon from "./CategoryIcon";

/*
 * The cover thumbnail: a shimmer while it downloads, then it fades in from blurred to sharp.
 */
function CoverImage({ cover }: { cover: CertificateView["pages"][number] }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );

  return (
    <>
      {status === "loading" && (
        <div
          aria-hidden="true"
          className="absolute inset-2 animate-pulse rounded bg-line motion-reduce:animate-none"
        />
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        // the image can finish (or fail) before React attaches onLoad / onError
        ref={(el) => {
          if (el?.complete) setStatus(el.naturalWidth > 0 ? "loaded" : "error");
        }}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        src={cover.thumb.src}
        srcSet={cover.thumb.srcSet}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw"
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
        loading="lazy"
        className={`relative h-full w-full object-contain p-2 transition-[opacity,filter] duration-500 motion-reduce:transition-none ${
          status === "loading" ? "opacity-0 blur-md" : "opacity-100 blur-0"
        }`}
      />
    </>
  );
}

/*
 * One card = thumbnail + title + issuer/date + a 3-line description. The only interactive
 * element is the button at the bottom, stretched over the whole card (same pattern as
 * ResearchHubCard), so the card is fully clickable but has ONE tab stop.
 * The image uses object-contain: a certificate must never be cropped, and portrait and
 * landscape documents both sit nicely on the same 4:3 "desk".
 */
export default function CertificateCard({
  item,
  onOpen,
}: {
  item: CertificateView;
  onOpen: () => void;
}) {
  const cover = item.pages[0];
  const pageCount = item.pages.length;

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-teal motion-reduce:transition-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-line bg-bg shadow-[0_6px_22px_rgba(13,42,92,0.12)]">
        <CoverImage cover={cover} />
      </div>

      <div className="flex-1">
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[13px] font-bold text-teal">
            <CategoryIcon category={item.category} size={14} />
            {CATEGORY_META[item.category].label}
          </span>
          {pageCount > 1 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[13px] font-bold text-muted">
              {/* stacked pages */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="8" y="3" width="13" height="13" rx="2" />
                <path d="M16 20H5a2 2 0 0 1-2-2V8" />
              </svg>
              {pageCount} صور
            </span>
          )}
        </div>
        <h2 className="mt-2 text-[18px] font-extrabold leading-relaxed text-ink">
          {item.title}
        </h2>
        {item.issuer && (
          <p className="mt-0.5 text-[14px] font-semibold leading-relaxed text-teal">
            {item.issuer}
          </p>
        )}
        {item.dateLabel && (
          <p className="text-[14px] leading-relaxed text-muted">
            {item.dateLabel}
          </p>
        )}
        {item.description && (
          <p className="mt-2 line-clamp-3 text-[15px] leading-[1.8] text-muted">
            {item.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-label={`عرض الشهادة: ${item.title}`}
          className="cursor-pointer text-[15px] font-bold text-teal outline-none after:absolute after:inset-0 after:content-['']"
        >
          عرض الشهادة
        </button>
        <span
          aria-hidden="true"
          className="grid h-8 w-8 place-items-center rounded-full border border-line bg-bg text-teal transition-colors group-hover:bg-teal group-hover:text-white motion-reduce:transition-none"
        >
          {/* magnifier */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5" />
          </svg>
        </span>
      </div>
    </article>
  );
}
