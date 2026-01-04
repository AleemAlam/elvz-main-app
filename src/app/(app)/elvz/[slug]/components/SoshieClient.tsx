'use client'

import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { SocialMediaSettings } from './SocialMediaSettings'

/**
 * Client-side Soshie features - Settings sidebar and OAuth success/error toasts
 */
export function SoshieClient() {
  const searchParams = useSearchParams()
  const [dismissed, setDismissed] = useState(false)

  // Derive message from search params (no setState in effect)
  const message = useMemo(() => {
    if (dismissed) return null

    const success = searchParams.get('success')
    const error = searchParams.get('error')

    if (success === 'true') {
      return {
        type: 'success' as const,
        text: 'Instagram connected successfully!',
      }
    } else if (error) {
      const errorMessages: Record<string, string> = {
        cancelled: 'Login was cancelled.',
        no_code: 'No authorization code received.',
        no_instagram:
          'No Instagram Business account found. Please connect your Instagram to a Facebook Page.',
        auth_failed: 'Authentication failed. Please try again.',
      }
      return {
        type: 'error' as const,
        text: errorMessages[error] || 'An error occurred.',
      }
    }
    return null
  }, [searchParams, dismissed])

  // Auto-dismiss and clear URL after showing message
  useEffect(() => {
    if (message && !dismissed) {
      // Clear the URL params
      window.history.replaceState({}, '', '/elvz/soshie')

      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => setDismissed(true), 5000)
      return () => clearTimeout(timer)
    }
  }, [message, dismissed])

  return (
    <>
      {/* Toast Message */}
      {message && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-lg px-4 py-3 shadow-lg ${
            message.type === 'success'
              ? 'bg-green-900/90 text-green-100'
              : 'bg-red-900/90 text-red-100'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
            {message.text}
            <button
              onClick={() => setDismissed(true)}
              className="ml-2 opacity-70 hover:opacity-100"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Settings Button */}
      <SocialMediaSettings />
    </>
  )
}
