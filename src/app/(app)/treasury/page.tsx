import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Treasury',
  description: 'Manage your treasury and credits',
}

export default function TreasuryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Treasury
        </h1>
        <p className="mt-2 text-gray-400">Manage your credits and payments</p>
      </div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <p className="text-gray-500">Treasury features coming soon...</p>
      </div>
    </div>
  )
}
