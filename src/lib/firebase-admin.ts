import { getApps, initializeApp, cert, App } from 'firebase-admin/app'
import { getFirestore, Firestore } from 'firebase-admin/firestore'
import { getStorage, Storage } from 'firebase-admin/storage'

/**
 * Firebase Admin SDK initialization for server-side operations
 * Uses service account credentials to bypass security rules
 */

let adminApp: App
let adminDb: Firestore
let adminStorage: Storage

function initializeAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]
  }

  // Parse service account from environment variable
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!serviceAccountJson) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set')
  }

  let serviceAccount: object
  try {
    serviceAccount = JSON.parse(serviceAccountJson)
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON')
  }

  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
  if (!storageBucket) {
    throw new Error(
      'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET environment variable is not set'
    )
  }

  return initializeApp({
    credential: cert(serviceAccount as Parameters<typeof cert>[0]),
    storageBucket,
  })
}

/**
 * Get Firebase Admin App instance
 */
export function getAdminApp(): App {
  if (!adminApp) {
    adminApp = initializeAdminApp()
  }
  return adminApp
}

/**
 * Get Firestore Admin instance (bypasses security rules)
 */
export function getAdminDb(): Firestore {
  if (!adminDb) {
    adminDb = getFirestore(getAdminApp())
  }
  return adminDb
}

/**
 * Get Storage Admin instance (bypasses security rules)
 */
export function getAdminStorage(): Storage {
  if (!adminStorage) {
    adminStorage = getStorage(getAdminApp())
  }
  return adminStorage
}
