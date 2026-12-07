export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 pb-14 pt-8" aria-busy="true">
      <span role="status" className="sr-only">
        جارٍ التحميل…
      </span>
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="mb-4 h-4 w-32 rounded bg-line/60" />
        <div className="aspect-[4/3] rounded-3xl border border-line bg-line/40 sm:aspect-[16/9]" />
        <div className="mx-auto mt-7 max-w-3xl space-y-4">
          <div className="h-4 w-24 rounded bg-line/60" />
          <div className="h-9 w-3/4 rounded bg-line/60" />
          <div className="h-24 rounded-xl border border-line bg-surface" />
          <div className="h-4 w-full rounded bg-line/60" />
          <div className="h-4 w-5/6 rounded bg-line/60" />
        </div>
      </div>
    </main>
  );
}
