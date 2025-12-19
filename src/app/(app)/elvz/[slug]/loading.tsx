export default function ElfLoading() {
  return (
    <div className="space-y-8">
      {/* Back link skeleton */}
      <div className="h-5 w-28 animate-pulse rounded bg-gray-800" />

      {/* Header skeleton */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="h-48 w-48 animate-pulse rounded-2xl bg-gray-800" />
        <div className="flex-1 space-y-4">
          <div>
            <div className="h-10 w-48 animate-pulse rounded bg-gray-800" />
            <div className="mt-2 h-6 w-32 animate-pulse rounded bg-gray-800" />
          </div>
          <div className="h-16 w-full animate-pulse rounded bg-gray-800" />
          <div className="h-12 w-48 animate-pulse rounded-xl bg-gray-800" />
        </div>
      </div>

      {/* Content skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="h-4 w-64 animate-pulse rounded bg-gray-800" />
      </div>
    </div>
  )
}
