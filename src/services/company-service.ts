import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type SocialLink = {
  name: string
  profileUsername: string
  url: string
}

export type Company = {
  id: string
  brand: string
  website: string
  industry: string
  region: string
  social: SocialLink[]
  user_id: string
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateCompanyInput = {
  brand: string
  website: string
  industry: string
  region: string
  social: SocialLink[]
  user_id: string
}

// ============================================================================
// Company Service
// ============================================================================

const COLLECTION = 'companies'

/**
 * Create a new company
 */
export async function createCompany(
  input: CreateCompanyInput
): Promise<Company> {
  const db = getAdminDb()
  const docRef = await db.collection(COLLECTION).add({
    ...input,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as Company
}

/**
 * Get company by ID
 */
export async function getCompanyById(id: string): Promise<Company | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as Company
}

/**
 * Get company by user ID
 */
export async function getCompanyByUserId(
  userId: string
): Promise<Company | null> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('user_id', '==', userId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as Company
}

/**
 * Update company
 */
export async function updateCompany(
  id: string,
  data: Partial<CreateCompanyInput>
): Promise<void> {
  const db = getAdminDb()
  await db
    .collection(COLLECTION)
    .doc(id)
    .update({
      ...data,
      updated_at: FieldValue.serverTimestamp(),
    })
}

/**
 * Delete company
 */
export async function deleteCompany(id: string): Promise<void> {
  const db = getAdminDb()
  await db.collection(COLLECTION).doc(id).delete()
}
