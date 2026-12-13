export default function ProductLoading() {
  return (
    <main className="bg-[#F6F5F1]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-10 md:py-16">
        <div className="h-3 w-40 vela-shimmer mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-7 h-[460px] sm:h-[580px] vela-shimmer border border-[#E5E2DC]" />

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="h-3 w-28 vela-shimmer" />
              <div className="h-10 w-4/5 vela-shimmer" />
              <div className="h-5 w-24 vela-shimmer" />
            </div>

            <div className="space-y-2 pt-2">
              <div className="h-3 w-full vela-shimmer" />
              <div className="h-3 w-5/6 vela-shimmer" />
            </div>

            <div className="grid grid-cols-4 gap-2 pt-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-11 vela-shimmer border border-[#E5E2DC]" />
              ))}
            </div>

            <div className="h-12 w-full vela-shimmer" />
          </div>
        </div>
      </div>
    </main>
  );
}
