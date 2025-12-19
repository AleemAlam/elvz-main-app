'use client'

import { useEffect } from 'react'

type LoginErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * Error boundary for the login route
 * Catches and displays errors that occur during login
 */
export default function LoginError({ error, reset }: LoginErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Login error:', error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-600">
          Something went wrong
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          We encountered an error while loading the login page.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
