'use client'

import { useEffect, useCallback } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { useRouter } from 'next/navigation'
import {
  userAtom,
  authLoadingAtom,
  isAuthenticatedAtom,
  saveUserToCookie,
  type AuthUser,
} from '@/lib/auth-atoms'
import {
  signInWithGoogle as firebaseSignInWithGoogle,
  signOut as firebaseSignOut,
  onAuthStateChange,
} from '@/services/auth-service'

/**
 * Hook for authentication state and actions
 */
export function useAuth() {
  const [user, setUser] = useAtom(userAtom)
  const [loading, setLoading] = useAtom(authLoadingAtom)
  const isAuthenticated = useAtomValue(isAuthenticatedAtom)
  const router = useRouter()

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChange((firebaseUser) => {
      if (firebaseUser) {
        const authUser: AuthUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        }
        setUser(authUser)
        saveUserToCookie(authUser)
      } else {
        setUser(null)
        saveUserToCookie(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [setUser, setLoading])

  /**
   * Sign in with Google
   */
  const signInWithGoogle = useCallback(async () => {
    try {
      setLoading(true)
      await firebaseSignInWithGoogle()
      router.push('/home')
    } catch (error) {
      console.error('Sign in error:', error)
      setLoading(false)
      throw error
    }
  }, [router, setLoading])

  /**
   * Sign out and redirect to login
   */
  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut()
      router.push('/login')
    } catch (error) {
      console.error('Sign out error:', error)
      throw error
    }
  }, [router])

  return {
    user,
    loading,
    isAuthenticated,
    signInWithGoogle,
    signOut,
  }
}
