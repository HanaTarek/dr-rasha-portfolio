"use client";

import { useState } from "react";
import VideoEmbed from "@/components/VideoEmbed";
import type { Program } from "@/lib/interviews-clean";

/*
 * One podcast = one connected "playlist" block:
 *   - big player for the selected video (+ its title / description)
 *   - a list of all the other videos of the same podcast next to it
 * Clicking a video in the list swaps the player, so the user keeps watching
 * on the page and every video of the podcast stays one tap away.
 */
const TONES = [
  {
    text: "text-teal",
    badge: "bg-teal",
    active: "border-transparent bg-teal",
    activeIcon: "bg-[#0a1428] text-teal",
    hover: "hover:bg-teal/5",
  },
  {
    text: "text-gold",
    badge: "bg-gold",
    active: "border-transparent bg-gold",
    activeIcon: "bg-[#0a1428] text-gold",
    hover: "hover:bg-gold/5",
  },
] as const;

/** the Studio thumbnail wins; YouTube falls back to its own; Facebook has none */
function coverOf(v: Program["videos"][number]): string | undefined {
  if (v.poster) return v.poster;
  return v.embed.provider === "youtube"
    ? `https://i.ytimg.com/vi/${v.embed.id}/mqdefault.jpg`
    : undefined;
}

export default function ProgramPlaylist({
  program,
  toneIndex,
}: {
  program: Program;
  toneIndex: number;
}) {
  const tone = TONES[toneIndex % TONES.length];
  const [activeKey, setActiveKey] = useState(program.videos[0]._key);
  const activeIndex = Math.max(
    0,
    program.videos.findIndex((v) => v._key === activeKey),
  );
  const current = program.videos[activeIndex];
  const isEpisodes = program.layout === "episodes";
  const hasList = program.videos.length > 1;

  return (
    <div
      className={`grid gap-5 ${hasList ? "lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6" : ""}`}
    >
      {/* ── player + current video info ── */}
      <div className="min-w-0">
        <div className="overflow-hidden rounded-xl bg-[#0a1428]">
          {/* key → fresh player when the selected video changes */}
          <VideoEmbed
            key={current._key}
            id={`${program._id}-${current._key}`}
            embed={current.embed}
            title={current.title}
            poster={current.poster}
          />
        </div>

        <div className="mt-3 px-1">
          {isEpisodes && (
            <span
              className={`mb-1 inline-block rounded-full px-3 text-sm font-extrabold leading-7 text-[#0a1428] ${tone.badge}`}
            >
              الحلقة {activeIndex + 1}
            </span>
          )}
          <h3 className="text-lg font-extrabold leading-relaxed text-ink md:text-xl">
            {current.title}
          </h3>
          {current.description && (
            <p className="mt-0.5 text-[15px] leading-8 text-muted">
              {current.description}
            </p>
          )}
        </div>
      </div>

      {/* ── the other videos of this podcast ── */}
      {hasList && (
        <aside className="relative" aria-label={`فيديوهات ${program.title}`}>
          <ul className="max-h-80 space-y-2 overflow-y-auto pe-1 lg:absolute lg:inset-0 lg:max-h-none">
            {program.videos.map((v, i) => {
              const on = v._key === current._key;
              const cover = coverOf(v);
              return (
                <li key={v._key}>
                  <button
                    type="button"
                    onClick={() => setActiveKey(v._key)}
                    aria-current={on ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl border border-s-4 p-3 text-start transition-colors ${
                      on
                        ? tone.active
                        : `border-line border-s-transparent bg-surface ${tone.hover}`
                    }`}
                  >
                    {cover ? (
                      <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-[#0a1428] sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-1 start-1 grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs font-extrabold ${
                            on ? tone.activeIcon : "bg-[#0a1428]/80 text-white"
                          }`}
                        >
                          {on ? (
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          ) : (
                            i + 1
                          )}
                        </span>
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                          on ? tone.activeIcon : "bg-line/60 text-muted"
                        }`}
                      >
                        {on ? (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        ) : (
                          i + 1
                        )}
                      </span>
                    )}
                    <span
                      className={`line-clamp-2 text-[15px] font-bold leading-7 ${
                        on ? "text-[#0a1428]" : "text-muted"
                      }`}
                    >
                      {v.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      )}
    </div>
  );
}