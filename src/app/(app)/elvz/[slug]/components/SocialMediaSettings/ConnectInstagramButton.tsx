'use client'

import { useState } from 'react'
import { Instagram, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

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

    // Generate a random state string for security (CSRF protection)
    const state = Math.random().toString(36).substring(7)
    localStorage.setItem('oauth_state', state)

    const clientId = process.env.NEXT_PUBLIC_FB_CLIENT_ID
    const redirectUri = process.env.NEXT_PUBLIC_FB_REDIRECT_URI
    const configId = process.env.NEXT_PUBLIC_FB_CONFIG_ID

    if (!clientId || !redirectUri || !configId) {
      console.error('Missing Facebook OAuth environment variables')
      setIsLoading(false)
      return
    }

    // Construct the "Login for Business" URL
    const authUrl = `https://www.facebook.com/v22.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&config_id=${configId}&response_type=code&override_default_response_type=true`

    // Redirect to Facebook OAuth
    window.location.href = authUrl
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
