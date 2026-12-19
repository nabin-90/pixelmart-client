export default function DashboardLoading() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div aria-busy="true" className="animate-pulse">
        <div className="h-9 w-56 rounded-lg bg-ink/10" />
        <div className="mt-3 h-5 w-80 max-w-full rounded-lg bg-ink/10" />
        <div className="mt-8 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-4"
            >
              <div className="h-14 w-14 shrink-0 rounded-xl bg-sand" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 rounded-md bg-ink/10" />
                <div className="h-3.5 w-1/3 rounded-md bg-ink/10" />
              </div>
              <div className="h-8 w-20 rounded-full bg-ink/10" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
