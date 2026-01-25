'use client'

import { useQuery } from '@tanstack/react-query'
import { ConnectedInstagramCard } from './ConnectedInstagramCard'
import { ConnectInstagramButton } from './ConnectInstagramButton'
import { WelcomeMessageSettings } from './WelcomeMessageSettings'

type InstagramConnection = {
  id: string
  instagram_username: string
  instagram_id: string
  page_name: string
  profile_picture_url?: string
}

/**
 * Accounts tab - Shows connected Instagram accounts or connect button
 * Fetches connections based on the authenticated user (via cookie)
 */
export function AccountsTab() {
  const {
    data: connections,
    isLoading,
    refetch,
  } = useQuery<InstagramConnection[]>({
    queryKey: ['instagram-connections'],
    queryFn: async () => {
      const res = await fetch('/api/instagram/connected')
      if (!res.ok) {
        throw new Error('Failed to fetch connections')
      }
      const data = await res.json()
      return data.connections || []
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white">Connected Accounts</h3>
        <div className="animate-pulse rounded-lg border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-4 w-24 rounded bg-zinc-800" />
              <div className="h-3 w-16 rounded bg-zinc-800" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  const hasConnections = connections && connections.length > 0

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-white">Connected Accounts</h3>

      {hasConnections ? (
        <div className="space-y-4">
          {connections.map((connection) => (
            <div key={connection.id} className="space-y-2">
              <ConnectedInstagramCard
                id={connection.id}
                username={connection.instagram_username}
                pageName={connection.page_name}
                profilePicUrl={connection.profile_picture_url}
                onDisconnect={() => refetch()}
              />
              <WelcomeMessageSettings
                connectionId={connection.id}
                username={connection.instagram_username}
              />
            </div>
          ))}
          {/* Add another account button */}
          <div className="pt-2">
            <ConnectInstagramButton variant="outline" />
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
          <p className="mb-4 text-center text-sm text-zinc-400">
            Connect your Instagram Business account to start managing your
            social media.
          </p>
          <ConnectInstagramButton />
        </div>
      )}
    </div>
  )
}
