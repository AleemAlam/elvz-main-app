import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { CompetitorAnalysisData } from '@/types'

// ============================================================================
// Types
// ============================================================================

export type CompetitiveAnalysis = {
  id: string
  companyId: string
  marketOverview: string
  marketConcentration: string
  competitionType: string
  opportunities: string
  threats: string
  positioning: string
  competitorResponses: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CreateCompetitiveAnalysisInput = {
  companyId: string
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

const COLLECTION = 'competitive_analysis'

/**
 * Create competitive analysis from agent data
 */
export async function createCompetitiveAnalysis(
  companyId: string,
  data: CompetitorAnalysisData
): Promise<CompetitiveAnalysis> {
  const input: CreateCompetitiveAnalysisInput = {
    companyId,
    marketOverview: data.marketOverview,
    marketConcentration: data.marketConcentration,
    competitionType: data.competitionType,
    opportunities: data.opportunities,
    threats: data.threats,
    positioning: data.positioning,
    competitorResponses: data.competitorResponses,
  }

  const docRef = await addDoc(collection(db, COLLECTION), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  const snapshot = await getDoc(docRef)
  return { id: docRef.id, ...snapshot.data() } as CompetitiveAnalysis
}

/**
 * Get competitive analysis by ID
 */
export async function getCompetitiveAnalysisById(
  id: string
): Promise<CompetitiveAnalysis | null> {
  const docRef = doc(db, COLLECTION, id)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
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
  const q = query(
    collection(db, COLLECTION),
    where('companyId', '==', companyId)
  )
  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as CompetitiveAnalysis
}
