import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import type { CompetitorAnalysisData } from '@/types'

// ============================================================================
// Types
// ============================================================================

export type CompetitiveAnalysis = {
  id: string
  company_id: string
  user_id: string
  marketOverview: string
  marketConcentration: string
  competitionType: string
  opportunities: string
  threats: string
  positioning: string
  competitorResponses: string
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateCompetitiveAnalysisInput = {
  company_id: string
  user_id: string
  marketOverview: string
  marketConcentration: string
  competitionType: string
  opportunities: string
  threats: string
  positioning: string
  competitorResponses: string
}

// ============================================================================
// Competitive Analysis Service
// ============================================================================

const COLLECTION = 'competitive_analyses'

/**
 * Create competitive analysis from agent data
 */
export async function createCompetitiveAnalysis(
  companyId: string,
  userId: string,
  data: CompetitorAnalysisData
): Promise<CompetitiveAnalysis> {
  const db = getAdminDb()

  // Map agent data to our schema
  const input: CreateCompetitiveAnalysisInput = {
    company_id: companyId,
    user_id: userId,
    marketOverview: data.marketOverview || '',
    marketConcentration: data.marketConcentration || '',
    competitionType: data.competitionType || '',
    opportunities:
      data.swotAnalysis?.opportunities ||
      data.differentiationOpportunities ||
      '',
    threats: data.swotAnalysis?.threats || data.entryBarriers || '',
    positioning: data.positioning || '',
    competitorResponses: data.competitorResponses || '',
  }

  const docRef = await db.collection(COLLECTION).add({
    ...input,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as CompetitiveAnalysis
}

/**
 * Get competitive analysis by ID
 */
export async function getCompetitiveAnalysisById(
  id: string
): Promise<CompetitiveAnalysis | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as CompetitiveAnalysis
}

/**
 * Get competitive analysis by company ID
 */
export async function getCompetitiveAnalysisByCompanyId(
  companyId: string
): Promise<CompetitiveAnalysis | null> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('company_id', '==', companyId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as CompetitiveAnalysis
}

/**
 * Update competitive analysis
 */
export async function updateCompetitiveAnalysis(
  id: string,
  data: Partial<Omit<CreateCompetitiveAnalysisInput, 'company_id' | 'user_id'>>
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
