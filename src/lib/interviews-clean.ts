import { stegaClean } from "next-sanity";
import { urlFor } from "./sanity";
import type { SanityImage } from "./types";
import { isLayout, parseVideo, type Embed, type Layout } from "./interviews";

export type RawProgram = {
  _id: string;
  title?: string;
  slug?: string;
  layout?: string | null;
  description?: string;
  videos?:
    | {
        _key: string;
        title?: string;
        description?: string;
        url?: string;
        thumbnail?: SanityImage;
      }[]
    | null;
};

export type Video = {
  _key: string;
  title: string;
  description?: string;
  embed: Embed;
  /** custom cover chosen in the Studio (optional) */
  poster?: string;
};

export type Program = {
  _id: string;
  title: string;
  slug: string;
  layout: Layout;
  description?: string;
  videos: Video[];
};

/** Facebook "Copy link" gives short/redirect links that the embed player rejects */
const FB_SHORT = /fb\.watch|\/share\/[vr]\//;

/**
 * Follows a Facebook short link (fb.watch/xxx, facebook.com/share/v/xxx) to the
 * real video URL, so the embed player accepts it. Server only.
 * Falls back to the original link if Facebook doesn't redirect (e.g. login wall).
 */
async function resolveEmbed(embed: Embed): Promise<Embed> {
  if (embed.provider !== "facebook" || !FB_SHORT.test(embed.url)) return embed;

  try {
    const res = await fetch(embed.url, {
      redirect: "follow",
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      },
      next: { revalidate: 86400 }, // cache the resolved link for a day
    });
    // re-validate: only a real single Facebook video is accepted
    const final = parseVideo(res.url);
    if (final?.provider === "facebook" && !FB_SHORT.test(final.url)) {
      return final;
    }
  } catch {
    // network error → keep the original link
  }
  return embed;
}

/**
 * Turns raw Sanity data into safe, ready-to-render data.
 * Every link is re-validated here (never trust the CMS), and invalid videos are skipped.
 */
export async function cleanPrograms(
  raw?: RawProgram[] | null,
): Promise<Program[]> {
  const programs = await Promise.all(
    (raw ?? []).map(async (p): Promise<Program | null> => {
      const slug = stegaClean(p.slug ?? "");
      if (!slug) return null;
      const layout = stegaClean(p.layout ?? "");

      const videos = (
        await Promise.all(
          (p.videos ?? []).map(async (v): Promise<Video | null> => {
            const parsed = parseVideo(stegaClean(v.url ?? ""));
            if (!parsed) {
              console.warn(
                `[interviews] skipped an invalid link in "${slug}":`,
                v.url,
              );
              return null;
            }
            const embed = await resolveEmbed(parsed);
            const poster = v.thumbnail?.asset
              ? urlFor(v.thumbnail).width(960).auto("format").url()
              : undefined;
            return {
              _key: v._key,
              title: v.title ?? "",
              description: v.description,
              embed,
              poster,
            };
          }),
        )
      ).filter((v): v is Video => v !== null);

      if (videos.length === 0) return null;

      return {
        _id: p._id,
        title: p.title ?? "",
        slug,
        layout: isLayout(layout) ? layout : "episodes",
        description: p.description,
        videos,
      };
    }),
  );

  return programs.filter((p): p is Program => p !== null);
}
