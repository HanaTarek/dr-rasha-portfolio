/*
 * Presentational (no hooks): works in server and client components.
 * The wrapper reserves the exact box with aspect-ratio (zero layout shift) and paints the
 * ~1 KB blurred LQIP as its background, so on a slow network the visitor sees a soft preview
 * of the photo straight away; the real image simply paints over it when it arrives.
 */
type Props = {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  lqip?: string;
  /** intrinsic size, used for the aspect ratio and as width/height attributes */
  width: number;
  height: number;
  /** only for the one image that is visible on first paint */
  priority?: boolean;
  className?: string;
  imgClassName?: string;
};

export default function EventImage({
  src,
  srcSet,
  sizes,
  alt,
  lqip,
  width,
  height,
  priority = false,
  className = "",
  imgClassName = "",
}: Props) {
  return (
    <div
      className={`relative overflow-hidden bg-line/40 ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
        ...(lqip
          ? {
              backgroundImage: `url("${lqip}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {}),
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
