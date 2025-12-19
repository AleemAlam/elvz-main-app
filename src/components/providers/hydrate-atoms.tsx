'use client'

import { useEffect, useRef } from 'react'
import { useSetAtom } from 'jotai'
import { userAtom, authLoadingAtom, type AuthUser } from '@/lib/auth-atoms'

type HydrateAtomsProps = {
  user: AuthUser | null
  children: React.ReactNode
}

/**
 * Hydrates Jotai atoms with server-side data
 * Uses useEffect to hydrate after initial render
 */
export function HydrateAtoms({ user, children }: HydrateAtomsProps) {
  const setUser = useSetAtom(userAtom)
  const setLoading = useSetAtom(authLoadingAtom)
  const isHydrated = useRef(false)

  useEffect(() => {
    if (!isHydrated.current) {
      setUser(user)
      setLoading(false)
      isHydrated.current = true
    }
  }, [user, setUser, setLoading])

  return <>{children}</>
}
