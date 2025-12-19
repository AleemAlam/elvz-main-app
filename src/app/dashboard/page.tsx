import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard - Elvz',
  description: 'Manage your Elvz content and analytics',
}

/**
 * Dashboard page - Server Component
 * Main application dashboard for authenticated users
 */
export default function DashboardPage() {
  return (
    <div className="min-h-screen p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Welcome to your Elvz dashboard
        </p>
      </header>
      <main>
        {/* Dashboard content will be added here */}
        <div className="rounded-lg border border-gray-200 p-6 dark:border-gray-800">
          <p className="text-gray-500">Dashboard content coming soon</p>
        </div>
      </main>
    </div>
  )
}
