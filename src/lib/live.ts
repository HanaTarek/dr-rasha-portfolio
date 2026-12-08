import { defineLive } from "next-sanity/live";
import { client } from "./sanity";

// توكن بصلاحية Viewer من sanity.io/manage → API → Tokens
const token = process.env.SANITY_API_READ_TOKEN;
if (!token) throw new Error("Missing SANITY_API_READ_TOKEN");

// sanityFetch: جلب المحتوى مع تحديث الكاش تلقائيًا
// SanityLive: يستمع لأي نشر ويحدّث الصفحة خلال ثوانٍ (بدون webhook)
const live = defineLive({
  client,
  serverToken: token,
  browserToken: token,
});

export const SanityLive = live.SanityLive;

/** Every cached query also carries this tag, so /api/revalidate can expire the whole site at once. */
export const SITE_TAG = "site";

export const sanityFetch: typeof live.sanityFetch = (options) =>
  live.sanityFetch({ ...options, tags: [SITE_TAG, ...(options.tags ?? [])] });
