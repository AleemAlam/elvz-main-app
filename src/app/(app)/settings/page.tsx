import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your account settings',
}

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-2 text-gray-400">
          Manage your account and preferences
        </p>
      </div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <p className="text-gray-500">Settings features coming soon...</p>
      </div>
    </div>
  )
}
