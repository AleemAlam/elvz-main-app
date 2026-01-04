import { cookies } from 'next/headers'
import type { AuthUser } from '@/lib/auth-atoms'
import { AUTH_COOKIE_NAME } from './constant'

/**
 * Get user from cookie on the server side
 * Used for SSR to check auth state without client-side hydration
 */
export async function getServerUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(AUTH_COOKIE_NAME)

  if (!cookie?.value) {
    return null
  }

  try {
    return JSON.parse(cookie.value) as AuthUser
  } catch {
    return null
  }
}

/**
 * Check if user is authenticated on the server
 */
export async function isServerAuthenticated(): Promise<boolean> {
  const user = await getServerUser()
  return user !== null
}
