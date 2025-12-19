import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

// ============================================================================
// Types
// ============================================================================

export type Competitor = {
  id: string
  companyId: string
  name: string
  websiteUrl: string
  description?: string
  strengths?: string
  weaknesses?: string
  pricingStrategy?: string
  marketPosition?: string
  threatLevel?: 'low' | 'medium' | 'high'
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CreateCompetitorInput = {
  companyId: string
  name: string
  websiteUrl: string
  description?: string
  strengths?: string
  weaknesses?: string
  pricingStrategy?: string
  marketPosition?: string
  threatLevel?: 'low' | 'medium' | 'high'
}

// ============================================================================
// Competitor Service
// ============================================================================

const COLLECTION = 'competitors'

/**
 * Create a new competitor
 */
export async function createCompetitor(
  input: CreateCompetitorInput
): Promise<Competitor> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  const snapshot = await getDoc(docRef)
  return { id: docRef.id, ...snapshot.data() } as Competitor
}

/**
 * Create multiple competitors in batch
 */
export async function createCompetitorsBatch(
  companyId: string,
  competitors: Omit<CreateCompetitorInput, 'companyId'>[]
): Promise<number> {
  const batch = writeBatch(db)

  for (const competitor of competitors) {
    const docRef = doc(collection(db, COLLECTION))
    batch.set(docRef, {
      ...competitor,
      companyId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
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
  const docRef = doc(db, COLLECTION, id)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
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
  const q = query(
    collection(db, COLLECTION),
    where('companyId', '==', companyId)
  )
  const snapshot = await getDocs(q)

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
  const docRef = doc(db, COLLECTION, id)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Delete competitor
 */
export async function deleteCompetitor(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION, id)
  await deleteDoc(docRef)
}
