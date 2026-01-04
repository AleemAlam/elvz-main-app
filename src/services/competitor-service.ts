import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type Competitor = {
  id: string
  company_id: string
  user_id: string
  name: string
  websiteUrl: string
  description?: string
  strengths?: string
  weaknesses?: string
  uniqueSellingPoints?: string
  pricingStrategy?: string
  pricingDetails?: string
  targetCustomer?: string
  marketPosition?: string
  estimatedMarketShare?: string
  coreProducts?: string
  keyFeatures?: string
  technologyStack?: string
  threatLevel?: 'low' | 'medium' | 'high'
  threatReasoning?: string
  socialMediaPresence?: string
  contentStrategy?: string
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateCompetitorInput = {
  company_id: string
  user_id: string
  name: string
  websiteUrl: string
  description?: string
  strengths?: string
  weaknesses?: string
  uniqueSellingPoints?: string
  pricingStrategy?: string
  pricingDetails?: string
  targetCustomer?: string
  marketPosition?: string
  estimatedMarketShare?: string
  coreProducts?: string
  keyFeatures?: string
  technologyStack?: string
  threatLevel?: 'low' | 'medium' | 'high'
  threatReasoning?: string
  socialMediaPresence?: string
  contentStrategy?: string
}

// ============================================================================
// Competitor Service
// ============================================================================

const COLLECTION = 'competitors'

/**
 * Helper to remove undefined values
 */
function removeUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T
}

/**
 * Create a new competitor
 */
export async function createCompetitor(
  input: CreateCompetitorInput
): Promise<Competitor> {
  const db = getAdminDb()
  const cleanInput = removeUndefined(input)
  const docRef = await db.collection(COLLECTION).add({
    ...cleanInput,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as Competitor
}

/**
 * Create multiple competitors in batch
 */
export async function createCompetitorsBatch(
  companyId: string,
  userId: string,
  competitors: Omit<CreateCompetitorInput, 'company_id' | 'user_id'>[]
): Promise<number> {
  const db = getAdminDb()
  const batch = db.batch()

  for (const competitor of competitors) {
    const docRef = db.collection(COLLECTION).doc()
    const cleanInput = removeUndefined({
      ...competitor,
      company_id: companyId,
      user_id: userId,
    })
    batch.set(docRef, {
      ...cleanInput,
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
    })
  }

  await batch.commit()
  return competitors.length
}

/**
 * Get competitor by ID
 */
export async function getCompetitorById(
  id: string
): Promise<Competitor | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as Competitor
}

/**
 * Get competitors by company ID
 */
export async function getCompetitorsByCompanyId(
  companyId: string
): Promise<Competitor[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('company_id', '==', companyId)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as Competitor
  )
}

/**
 * Update competitor
 */
export async function updateCompetitor(
  id: string,
  data: Partial<CreateCompetitorInput>
): Promise<void> {
  const db = getAdminDb()
  const cleanData = removeUndefined(data)
  await db
    .collection(COLLECTION)
    .doc(id)
    .update({
      ...cleanData,
      updated_at: FieldValue.serverTimestamp(),
    })
}

/**
 * Delete competitor
 */
export async function deleteCompetitor(id: string): Promise<void> {
  const db = getAdminDb()
  await db.collection(COLLECTION).doc(id).delete()
}
