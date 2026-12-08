import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SITE_TAG } from "@/lib/live";

/*
 * Safety net for content updates.
 * <SanityLive /> refreshes the site only while a visitor's browser is connected at the moment
 * you publish. If nobody is, the server keeps serving the old cached content. This route
 * expires that cache, in two ways:
 *   1) Sanity webhook (automatic): POST here on every publish (set up once, see below)
 *   2) By hand:  https://<your-site>/api/revalidate?secret=<SANITY_REVALIDATE_SECRET>
 * Both need the SANITY_REVALIDATE_SECRET environment variable (any long random text).
 */
const secret = () => process.env.SANITY_REVALIDATE_SECRET;

export async function POST(req: NextRequest) {
  if (!secret()) return NextResponse.json({ error: "Missing SANITY_REVALIDATE_SECRET" }, { status: 500 });
  const { isValidSignature } = await parseBody(req, secret());
  if (!isValidSignature) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  revalidateTag(SITE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}

export async function GET(req: NextRequest) {
  if (!secret()) return NextResponse.json({ error: "Missing SANITY_REVALIDATE_SECRET" }, { status: 500 });
  if (req.nextUrl.searchParams.get("secret") !== secret())
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  revalidateTag(SITE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
