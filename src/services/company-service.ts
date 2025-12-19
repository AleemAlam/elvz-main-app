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
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

// ============================================================================
// Types
// ============================================================================

export type Company = {
  id: string
  name: string
  website: string
  industry: string
  region: string
  userId: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CreateCompanyInput = {
  name: string
  website: string
  industry: string
  region: string
  userId: string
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
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  const snapshot = await getDoc(docRef)
  return { id: docRef.id, ...snapshot.data() } as Company
}

/**
 * Get company by ID
 */
export async function getCompanyById(id: string): Promise<Company | null> {
  const docRef = doc(db, COLLECTION, id)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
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
  const q = query(collection(db, COLLECTION), where('userId', '==', userId))
  const snapshot = await getDocs(q)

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
  const docRef = doc(db, COLLECTION, id)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Delete company
 */
export async function deleteCompany(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION, id)
  await deleteDoc(docRef)
}
