/**
 * Loading state for the dashboard route
 * Displayed while the dashboard is loading
 */
export default function DashboardLoading() {
  return (
    <div className="min-h-screen p-8">
      <header className="mb-8">
        <div className="h-9 w-40 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        <div className="mt-2 h-5 w-64 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      </header>
      <main>
        <div className="rounded-lg border border-gray-200 p-6 dark:border-gray-800">
          <div className="space-y-4">
            <div className="h-4 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      </main>
    </div>
  )
}
