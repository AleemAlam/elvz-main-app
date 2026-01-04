import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'completed'

export type Campaign = {
  id: string
  company_id: string
  weekly_theme: string
  start_date: Timestamp | null
  status: CampaignStatus
  created_by_user_id: string
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateCampaignInput = {
  company_id: string
  weekly_theme: string
  start_date?: Date | null
  status?: CampaignStatus
  created_by_user_id: string
}

// ============================================================================
// Campaign Service
// ============================================================================

const COLLECTION = 'campaigns'

/**
 * Create a new campaign
 */
export async function createCampaign(
  input: CreateCampaignInput
): Promise<Campaign> {
  const db = getAdminDb()
  const docRef = await db.collection(COLLECTION).add({
    company_id: input.company_id,
    weekly_theme: input.weekly_theme,
    start_date: input.start_date || null,
    status: input.status || 'draft',
    created_by_user_id: input.created_by_user_id,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as Campaign
}

/**
 * Get campaign by ID
 */
export async function getCampaignById(id: string): Promise<Campaign | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as Campaign
}

/**
 * Get campaigns by company ID
 */
export async function getCampaignsByCompanyId(
  companyId: string
): Promise<Campaign[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('company_id', '==', companyId)
    .orderBy('created_at', 'desc')
    .get()

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Campaign)
}

/**
 * Update campaign
 */
export async function updateCampaign(
  id: string,
  data: Partial<Omit<CreateCampaignInput, 'company_id' | 'created_by_user_id'>>
): Promise<Campaign> {
  const db = getAdminDb()
  await db
    .collection(COLLECTION)
    .doc(id)
    .update({
      ...data,
      updated_at: FieldValue.serverTimestamp(),
    })

  const snapshot = await db.collection(COLLECTION).doc(id).get()
  return { id, ...snapshot.data() } as Campaign
}

/**
 * Activate campaign (set status to scheduled with start date)
 */
export async function activateCampaign(
  id: string,
  startDate: Date
): Promise<Campaign> {
  return updateCampaign(id, {
    status: 'scheduled',
    start_date: startDate,
  })
}

/**
 * Delete campaign
 */
export async function deleteCampaign(id: string): Promise<void> {
  const db = getAdminDb()
  await db.collection(COLLECTION).doc(id).delete()
}
