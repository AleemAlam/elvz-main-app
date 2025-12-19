import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'

const googleProvider = new GoogleAuthProvider()

/**
 * Sign in with Google using Firebase popup
 * @returns The authenticated user
 */
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider)
  return result.user
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth)
}

/**
 * Subscribe to auth state changes
 * @param callback Function to call when auth state changes
 * @returns Unsubscribe function
 */
export function onAuthStateChange(
  callback: (_user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback)
}

/**
 * Get the current user (sync)
 * @returns The current user or null
 */
export function getCurrentUser(): User | null {
  return auth.currentUser
}
