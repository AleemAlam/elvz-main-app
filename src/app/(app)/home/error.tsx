'use client'

import { useEffect } from 'react'

type HomeErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function HomeError({ error, reset }: HomeErrorProps) {
  useEffect(() => {
    console.error('Home error:', error)
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-500">
          Something went wrong
        </h2>
        <p className="mt-2 text-gray-400">
          We encountered an error while loading the home page.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
