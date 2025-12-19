/**
 * Loading state for the register route
 * Displayed while the page is loading
 */
export default function RegisterLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900 dark:border-gray-600 dark:border-t-gray-100" />
    </div>
  )
}
