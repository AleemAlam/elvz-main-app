'use client'

import { useState } from 'react'
import { Instagram, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buildFacebookOAuthUrl } from '@/services/meta-service'

type ConnectInstagramButtonProps = {
  variant?: 'default' | 'outline'
}

/**
 * Button that initiates Facebook/Instagram OAuth flow
 */
export function ConnectInstagramButton({
  variant = 'default',
}: ConnectInstagramButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleConnect = () => {
    setIsLoading(true)

    try {
      // Generate a random state string for security (CSRF protection)
      const state = Math.random().toString(36).substring(7)
      localStorage.setItem('oauth_state', state)

      // Use the Meta service to build the OAuth URL
      const authUrl = buildFacebookOAuthUrl(state)

      // Redirect to Facebook OAuth
      window.location.href = authUrl
    } catch (error) {
      console.error('Failed to initiate OAuth:', error)
      setIsLoading(false)
    }
  }

  if (variant === 'outline') {
    return (
      <Button
        variant="outline"
        onClick={handleConnect}
        disabled={isLoading}
        className="w-full border-zinc-700 hover:border-pink-500/50 hover:bg-pink-500/10"
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Instagram className="mr-2 h-4 w-4" />
        )}
        Add Another Account
      </Button>
    )
  }

  return (
    <Button
      onClick={handleConnect}
      disabled={isLoading}
      className="w-full bg-linear-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Instagram className="mr-2 h-4 w-4" />
      )}
      Connect Instagram
    </Button>
  )
}
