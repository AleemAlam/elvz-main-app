import { atom } from 'jotai'
import Cookies from 'js-cookie'

/**
 * User data stored in cookies and Jotai atom
 */
export type AuthUser = {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

// Cookie configuration
const AUTH_COOKIE_NAME = 'elvz_auth_user'
const COOKIE_OPTIONS: Cookies.CookieAttributes = {
  expires: 7, // 7 days
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
}

/**
 * Get user from cookie (for initial hydration)
 */
function getUserFromCookie(): AuthUser | null {
  if (typeof window === 'undefined') return null

  const cookie = Cookies.get(AUTH_COOKIE_NAME)
  if (!cookie) return null

  try {
    return JSON.parse(cookie) as AuthUser
  } catch {
    return null
  }
}

/**
 * Save user to cookie
 */
export function saveUserToCookie(user: AuthUser | null): void {
  if (user) {
    Cookies.set(AUTH_COOKIE_NAME, JSON.stringify(user), COOKIE_OPTIONS)
  } else {
    Cookies.remove(AUTH_COOKIE_NAME)
  }
}

/**
 * Auth user atom - stores the current authenticated user
 * Initialized from cookie for persistence across page reloads
 */
export const userAtom = atom<AuthUser | null>(getUserFromCookie())

/**
 * Loading state atom - true while checking auth state
 */
export const authLoadingAtom = atom<boolean>(true)

/**
 * Derived atom to check if user is authenticated
 */
export const isAuthenticatedAtom = atom((get) => get(userAtom) !== null)
