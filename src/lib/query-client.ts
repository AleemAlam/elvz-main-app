import { QueryClient } from '@tanstack/react-query'

/**
 * Creates a new QueryClient instance with default options
 * Used for both server and client-side query handling
 */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 60 seconds
        staleTime: 60 * 1000,
        // Don't refetch on window focus by default
        refetchOnWindowFocus: false,
      },
    },
  })
}

// Browser-side singleton pattern
let browserQueryClient: QueryClient | undefined = undefined

/**
 * Returns a QueryClient instance
 * On the server: creates a new client for each request
 * On the client: reuses the same client across the app
 */
export function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always create a new query client
    return makeQueryClient()
  } else {
    // Browser: create once and reuse
    if (!browserQueryClient) {
      browserQueryClient = makeQueryClient()
    }
    return browserQueryClient
  }
}
