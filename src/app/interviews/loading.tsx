export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-[1200px] px-5 pb-16 pt-8"
      aria-busy="true"
    >
      <span role="status" className="sr-only">
        جارٍ تحميل اللقاءات…
      </span>

      <header className="mb-6 max-w-3xl">
        <h1 className="mb-2.5 text-[clamp(24px,3.4vw,34px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          اللقاءات
        </h1>
        <p className="leading-loose text-muted">
          برامج وسلاسل لقاءات مرئية. اختر أي فيديو من قائمة البرنامج لمشاهدته
          مباشرة هنا في الصفحة.
        </p>
      </header>

      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="mb-10 flex flex-wrap gap-2">
          {[20, 32, 28].map((w, i) => (
            <div
              key={i}
              className="h-9 rounded-full bg-line/60"
              style={{ width: `${w * 4}px` }}
            />
          ))}
        </div>

        {/* program header */}
        <div className="mb-5 max-w-3xl">
          <div className="h-8 w-56 rounded bg-line/60" />
          <div className="mt-2 h-6 w-full rounded bg-line/60" />
        </div>

        {/* player + playlist, same grid as ProgramPlaylist */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
          <div>
            <div className="aspect-video w-full rounded-xl bg-line/60" />
            <div className="mt-3 space-y-2 px-1">
              <div className="h-7 w-20 rounded-full bg-line/60" />
              <div className="h-6 w-3/5 rounded bg-line/60" />
              <div className="h-4 w-2/3 rounded bg-line/60" />
            </div>
          </div>
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-line/60" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
