export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-8">
      <span role="status" className="sr-only">
        جارٍ تحميل الشهادات…
      </span>

      <header className="mb-7 max-w-3xl">
        <h1 className="mb-2.5 text-[clamp(24px,3.4vw,34px)] font-extrabold leading-normal text-ink after:mt-1.5 after:block after:h-1 after:w-12 after:rounded-sm after:bg-gold after:content-['']">
          الشهادات
        </h1>
        <p className="leading-loose text-muted">
          قرارات التكليف وشهادات التقدير والدورات التدريبية والعضويات. اضغط على
          أي شهادة لعرضها بالحجم الكامل مع تفاصيلها، ثم تصفّح بقية الشهادات من
          نفس النافذة.
        </p>
      </header>

      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        {/* filter pill bar */}
        <div className="mb-6 inline-flex gap-1.5 rounded-2xl border border-line bg-surface p-1.5">
          {[72, 112, 104, 96].map((w, i) => (
            <div
              key={i}
              className="h-[44px] rounded-xl bg-line/60"
              style={{ width: w }}
            />
          ))}
        </div>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <div className="flex h-full flex-col rounded-xl border border-line bg-surface p-3.5">
                <div className="aspect-[4/3] w-full rounded-md border border-line bg-bg shadow-[0_6px_22px_rgba(13,42,92,0.12)]" />
                <div className="flex-1">
                  <div className="mt-3.5 flex h-[29px] items-center">
                    <div className="h-5 w-4/5 rounded bg-line/60" />
                  </div>
                  <div className="mt-0.5 flex h-[23px] items-center">
                    <div className="h-3.5 w-3/5 rounded bg-line/60" />
                  </div>
                  <div className="mt-2 space-y-2.5 py-1.5">
                    <div className="h-3.5 w-full rounded bg-line/60" />
                    <div className="h-3.5 w-full rounded bg-line/60" />
                    <div className="h-3.5 w-2/3 rounded bg-line/60" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="h-5 w-24 rounded bg-line/60" />
                  <div className="h-8 w-8 rounded-full border border-line bg-bg" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
