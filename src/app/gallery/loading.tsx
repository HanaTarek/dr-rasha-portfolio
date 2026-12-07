export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-8" aria-busy="true">
      <span role="status" className="sr-only">
        جارٍ تحميل المعرض…
      </span>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[14px] font-extrabold text-teal">المعرض</p>
        <h1 className="mb-2.5 text-[clamp(26px,3.6vw,38px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          أبرز الفعاليات
        </h1>
      </header>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="mb-9 grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-[1.3fr_1fr]">
          <div className="aspect-[16/10] bg-line/40" />
          <div className="space-y-4 p-8">
            <div className="h-4 w-28 rounded bg-line/60" />
            <div className="h-8 w-4/5 rounded bg-line/60" />
            <div className="h-4 w-1/2 rounded bg-line/60" />
            <div className="h-4 w-full rounded bg-line/60" />
            <div className="h-11 w-44 rounded-full bg-line/60" />
          </div>
        </div>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="aspect-[4/3] bg-line/40" />
              <div className="space-y-3 p-4">
                <div className="h-3.5 w-1/3 rounded bg-line/60" />
                <div className="h-5 w-4/5 rounded bg-line/60" />
                <div className="h-3.5 w-full rounded bg-line/60" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
