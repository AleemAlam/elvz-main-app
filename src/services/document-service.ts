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
import { ref, uploadString, getDownloadURL } from 'firebase/storage'
import { db, storage } from '@/lib/firebase'
import type { TBrandData } from '@/types'

// ============================================================================
// Types
// ============================================================================

export type Document = {
  id: string
  companyId: string
  type: 'brand_data' | 'report'
  storagePath: string
  storageUrl: string
  content?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CreateDocumentInput = {
  companyId: string
  type: 'brand_data' | 'report'
  storagePath?: string
  storageUrl?: string
  content?: string
}

// ============================================================================
// Storage Helpers
// ============================================================================

/**
 * Upload JSON data to Firebase Storage
 */
export async function uploadJsonToStorage(
  path: string,
  data: TBrandData | Record<string, unknown>
): Promise<{ storagePath: string; storageUrl: string }> {
  const storageRef = ref(storage, path)
  const jsonString = JSON.stringify(data, null, 2)

  await uploadString(storageRef, jsonString, 'raw', {
    contentType: 'application/json',
  })

  const storageUrl = await getDownloadURL(storageRef)

  return { storagePath: path, storageUrl }
}

// ============================================================================
// Document Service
// ============================================================================

const COLLECTION = 'documents'

/**
 * Create a new document
 */
export async function createDocument(
  input: CreateDocumentInput
): Promise<Document> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  const snapshot = await getDoc(docRef)
  return { id: docRef.id, ...snapshot.data() } as Document
}

/**
 * Get document by ID
 */
export async function getDocumentById(id: string): Promise<Document | null> {
  const docRef = doc(db, COLLECTION, id)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as Document
}

/**
 * Get documents by company ID
 */
export async function getDocumentsByCompanyId(
  companyId: string
): Promise<Document[]> {
  const q = query(
    collection(db, COLLECTION),
    where('companyId', '==', companyId)
  )
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Document)
}

/**
 * Create brand data document with storage upload
 */
export async function createBrandDataDocument(
  companyId: string,
  brandData: TBrandData | Record<string, unknown>
): Promise<Document> {
  // Upload to storage
  const storagePath = `companies/${companyId}/brand_data.json`
  const { storageUrl } = await uploadJsonToStorage(storagePath, brandData)

  // Create document record
  return createDocument({
    companyId,
    type: 'brand_data',
    storagePath,
    storageUrl,
  })
}

/**
 * Create report document
 */
export async function createReportDocument(
  companyId: string,
  reportContent: string
): Promise<Document> {
  return createDocument({
    companyId,
    type: 'report',
    content: reportContent,
  })
}
