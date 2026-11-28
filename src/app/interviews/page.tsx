import type { Metadata } from "next";
import { sanityFetch } from "@/lib/live";
import { INTERVIEWS_QUERY, clipCount, episodeCount } from "@/lib/interviews";
import { cleanPrograms, type RawProgram } from "@/lib/interviews-clean";
import { PlayerProvider } from "@/components/PlayerProvider";
import ProgramPlaylist from "@/components/ProgramPlaylist";

export const metadata: Metadata = {
  title: "اللقاءات | أ.د. رشا محمد أشرف",
};

export default async function InterviewsPage() {
  const { data } = await sanityFetch({ query: INTERVIEWS_QUERY });
  const programs = await cleanPrograms((data ?? []) as unknown as RawProgram[]);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-16 pt-8">
      <header className="mb-6 max-w-3xl">
        <h1 className="mb-2.5 text-[clamp(24px,3.4vw,34px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          اللقاءات
        </h1>
        <p className="leading-loose text-muted">
          برامج وسلاسل لقاءات مرئية. اختر أي فيديو من قائمة البرنامج لمشاهدته
          مباشرة هنا في الصفحة.
        </p>
      </header>

      {programs.length === 0 ? (
        <p className="rounded-lg border border-s-4 border-line border-s-teal bg-surface p-5 text-muted">
          لا توجد لقاءات بعد.
        </p>
      ) : (
        <>
          {/* quick jump to any podcast (plain anchors, no JS) */}
          {programs.length > 1 && (
            <nav aria-label="البرامج" className="mb-10 flex flex-wrap gap-2">
              {programs.map((p, i) => (
                <a
                  key={p._id}
                  href={`#${p.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-bold text-ink transition-colors hover:border-teal/60"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${i % 2 === 0 ? "bg-teal" : "bg-gold"}`}
                  />
                  {p.title}
                </a>
              ))}
            </nav>
          )}

          {/* One provider for the whole page → only one video plays at a time */}
          <PlayerProvider>
            <div className="space-y-14 md:space-y-16">
              {programs.map((program, i) => {
                const isEpisodes = program.layout === "episodes";
                const count = isEpisodes
                  ? episodeCount(program.videos.length)
                  : clipCount(program.videos.length);
                const gold = i % 2 === 1;

                return (
                  <section
                    key={program._id}
                    id={program.slug}
                    aria-labelledby={`${program._id}-title`}
                    className="scroll-mt-24 border-t border-line pt-8 first:border-t-0 first:pt-0"
                  >
                    <header className="mb-5 max-w-3xl">
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <h2
                          id={`${program._id}-title`}
                          className="text-[clamp(24px,3.4vw,34px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']"
                        >
                          {program.title}
                        </h2>
                        <span
                          className={`text-sm font-bold ${gold ? "text-gold" : "text-teal"}`}
                        >
                          {count}
                        </span>
                      </div>
                      {program.description && (
                        <p className="mt-1.5 leading-8 text-muted">
                          {program.description}
                        </p>
                      )}
                    </header>

                    <ProgramPlaylist program={program} toneIndex={i} />
                  </section>
                );
              })}
            </div>
          </PlayerProvider>
        </>
      )}
    </main>
  );
}
