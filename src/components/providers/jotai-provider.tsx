'use client'

import { Provider } from 'jotai'

type JotaiProviderProps = {
  children: React.ReactNode
}

/**
 * Jotai provider wrapper for client components
 */
export function JotaiProvider({ children }: JotaiProviderProps) {
  return <Provider>{children}</Provider>
}
