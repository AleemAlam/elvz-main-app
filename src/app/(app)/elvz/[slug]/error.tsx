'use client'

import { useEffect } from 'react'
import Link from 'next/link'

type ElfErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ElfError({ error, reset }: ElfErrorProps) {
  useEffect(() => {
    console.error('Elf page error:', error)
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-500">
          Something went wrong
        </h2>
        <p className="mt-2 text-gray-400">
          We encountered an error while loading this Elf.
        </p>
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Try again
          </button>
          <Link
            href="/home"
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
