export default function SettingsLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-9 w-28 animate-pulse rounded bg-gray-800" />
        <div className="mt-2 h-5 w-64 animate-pulse rounded bg-gray-800" />
      </div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="space-y-4">
          <div className="h-4 w-full animate-pulse rounded bg-gray-800" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-800" />
        </div>
      </div>
    </div>
  )
}
