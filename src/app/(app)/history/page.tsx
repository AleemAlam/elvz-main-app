import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'History',
  description: 'View your activity history',
}

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          History
        </h1>
        <p className="mt-2 text-gray-400">View your activity history</p>
      </div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <p className="text-gray-500">History features coming soon...</p>
      </div>
    </div>
  )
}
