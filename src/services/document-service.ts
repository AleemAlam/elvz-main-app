import { getAdminDb, getAdminStorage } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import type { TBrandData } from '@/types'

// ============================================================================
// Types
// ============================================================================

export type Document = {
  id: string
  company_id: string
  user_id: string
  raw_data_cloud_id: string | null
  document_cloud_id: string | null
  isDeleted: boolean
  history: string[]
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateDocumentInput = {
  company_id: string
  user_id: string
  raw_data_cloud_id?: string
  document_cloud_id?: string
}

// ============================================================================
// Storage Helpers
// ============================================================================

/**
 * Upload JSON data to Firebase Storage using Admin SDK
 */
export async function uploadJsonToStorage(
  path: string,
  data: TBrandData | Record<string, unknown> | string
): Promise<{ storagePath: string; storageUrl: string }> {
  const storage = getAdminStorage()
  const bucket = storage.bucket()
  const file = bucket.file(path)

  const content =
    typeof data === 'string' ? data : JSON.stringify(data, null, 2)

  await file.save(content, {
    contentType: 'application/json',
    metadata: {
      cacheControl: 'public, max-age=31536000',
    },
  })

  // Make the file publicly readable
  await file.makePublic()

  const storageUrl = `https://storage.googleapis.com/${bucket.name}/${path}`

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
  const db = getAdminDb()
  const docRef = await db.collection(COLLECTION).add({
    ...input,
    raw_data_cloud_id: input.raw_data_cloud_id || null,
    document_cloud_id: input.document_cloud_id || null,
    isDeleted: false,
    history: [],
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as Document
}

/**
 * Get document by ID
 */
export async function getDocumentById(id: string): Promise<Document | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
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
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('company_id', '==', companyId)
    .where('isDeleted', '==', false)
    .get()

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Document)
}

/**
 * Create document with brand data and report uploaded to storage
 */
export async function createCompanyDocument(
  companyId: string,
  userId: string,
  brandData: TBrandData | Record<string, unknown>,
  reportContent: string
): Promise<Document> {
  const timestamp = Date.now()

  // Upload raw brand data to storage
  const rawDataPath = `raw_data/${companyId}_brand_data_${timestamp}.json`
  const { storagePath: rawDataCloudId } = await uploadJsonToStorage(
    rawDataPath,
    brandData
  )

  // Upload report document to storage
  const reportPath = `documents/${companyId}_report_${timestamp}.json`
  const reportData = {
    content: reportContent,
    brandData,
    createdAt: new Date().toISOString(),
  }
  const { storagePath: documentCloudId } = await uploadJsonToStorage(
    reportPath,
    reportData
  )

  // Create document record
  return createDocument({
    company_id: companyId,
    user_id: userId,
    raw_data_cloud_id: rawDataCloudId,
    document_cloud_id: documentCloudId,
  })
}

/**
 * Update document with new version (adds old to history)
 */
export async function updateDocumentVersion(
  documentId: string,
  companyId: string,
  userId: string,
  brandData: TBrandData | Record<string, unknown>,
  reportContent: string
): Promise<Document> {
  const db = getAdminDb()
  const existingDoc = await getDocumentById(documentId)

  if (!existingDoc) {
    throw new Error('Document not found')
  }

  const timestamp = Date.now()

  // Upload new versions
  const rawDataPath = `raw_data/${companyId}_brand_data_${timestamp}.json`
  const { storagePath: rawDataCloudId } = await uploadJsonToStorage(
    rawDataPath,
    brandData
  )

  const reportPath = `documents/${companyId}_report_${timestamp}.json`
  const reportData = {
    content: reportContent,
    brandData,
    createdAt: new Date().toISOString(),
  }
  const { storagePath: documentCloudId } = await uploadJsonToStorage(
    reportPath,
    reportData
  )

  // Add old paths to history
  const history = [...existingDoc.history]
  if (existingDoc.raw_data_cloud_id) {
    history.push(existingDoc.raw_data_cloud_id)
  }
  if (existingDoc.document_cloud_id) {
    history.push(existingDoc.document_cloud_id)
  }

  // Update document
  await db.collection(COLLECTION).doc(documentId).update({
    raw_data_cloud_id: rawDataCloudId,
    document_cloud_id: documentCloudId,
    user_id: userId,
    history,
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await db.collection(COLLECTION).doc(documentId).get()
  return { id: documentId, ...snapshot.data() } as Document
}

/**
 * Soft delete document
 */
export async function deleteDocument(id: string): Promise<void> {
  const db = getAdminDb()
  await db.collection(COLLECTION).doc(id).update({
    isDeleted: true,
    updated_at: FieldValue.serverTimestamp(),
  })
}
