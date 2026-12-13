export default function CollectionLoading() {
  return (
    <main className="bg-[#F6F5F1]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
        <div className="pb-8 border-b border-[#E5E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="h-3 w-48 vela-shimmer" />
            <div className="h-12 w-72 vela-shimmer" />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-4 w-16 vela-shimmer" />
            ))}
          </div>
        </div>

        <div className="h-3 w-36 vela-shimmer mt-6 mb-8" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex flex-col">
              <div className="h-[340px] sm:h-[370px] xl:h-[400px] vela-shimmer border border-[#E5E2DC]/75" />
              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-3/4 vela-shimmer" />
                  <div className="h-3 w-1/2 vela-shimmer" />
                </div>
                <div className="h-4 w-14 vela-shimmer shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
