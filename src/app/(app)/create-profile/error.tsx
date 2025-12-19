'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type CreateProfileErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function CreateProfileError({
  error,
  reset,
}: CreateProfileErrorProps) {
  useEffect(() => {
    console.error('Create profile error:', error)
  }, [error])

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive">
            Something went wrong
          </h2>
          <p className="mt-2 text-muted-foreground">
            We encountered an error while setting up your profile.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <Button onClick={reset}>Try again</Button>
            <Button variant="outline" asChild>
              <Link href="/home">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
