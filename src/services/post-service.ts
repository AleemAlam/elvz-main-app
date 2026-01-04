import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type PostStatus = 'draft' | 'scheduled' | 'sent' | 'failed'

export type Post = {
  id: string
  campaign_id: string
  company_id: string
  day_index: number // 0-6 (Monday=0, Sunday=6)
  platform: string
  content_types: string[] // ["Photo", "Story", "Reel", "Carousel"]
  post_category: string // Post category type
  caption: string
  image_prompt: string
  best_time: string // "09:00"
  active: boolean
  status: PostStatus
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreatePostInput = {
  campaign_id: string
  company_id: string
  day_index: number
  platform: string
  content_types: string[]
  post_category: string
  caption: string
  image_prompt: string
  best_time: string
  active?: boolean
  status?: PostStatus
}

// ============================================================================
// Post Service
// ============================================================================

const COLLECTION = 'posts'

/**
 * Helper to remove undefined values
 */
function removeUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T
}

/**
 * Create a single post
 */
export async function createPost(input: CreatePostInput): Promise<Post> {
  const db = getAdminDb()
  const docRef = await db.collection(COLLECTION).add({
    ...removeUndefined(input),
    active: input.active ?? false,
    status: input.status ?? 'draft',
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as Post
}

/**
 * Create multiple posts in batch (for 7-day campaign)
 */
export async function createPostsBatch(
  posts: CreatePostInput[]
): Promise<Post[]> {
  if (posts.length === 0) return []

  const db = getAdminDb()
  const batch = db.batch()
  const docRefs: FirebaseFirestore.DocumentReference[] = []

  for (const post of posts) {
    const docRef = db.collection(COLLECTION).doc()
    docRefs.push(docRef)
    batch.set(docRef, {
      ...removeUndefined(post),
      active: post.active ?? false,
      status: post.status ?? 'draft',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
    })
  }

  await batch.commit()

  // Fetch all created posts
  const createdPosts: Post[] = []
  for (const docRef of docRefs) {
    const snapshot = await docRef.get()
    createdPosts.push({ id: docRef.id, ...snapshot.data() } as Post)
  }

  return createdPosts
}

/**
 * Get post by ID
 */
export async function getPostById(id: string): Promise<Post | null> {
  const db = getAdminDb()
  const snapshot = await db.collection(COLLECTION).doc(id).get()

  if (!snapshot.exists) {
    return null
  }

  return { id: snapshot.id, ...snapshot.data() } as Post
}

/**
 * Get posts by campaign ID
 */
export async function getPostsByCampaignId(
  campaignId: string
): Promise<Post[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('campaign_id', '==', campaignId)
    .orderBy('day_index', 'asc')
    .get()

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Post)
}

/**
 * Get posts by company ID
 */
export async function getPostsByCompanyId(companyId: string): Promise<Post[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(COLLECTION)
    .where('company_id', '==', companyId)
    .get()

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Post)
}

/**
 * Update a post
 */
export async function updatePost(
  id: string,
  data: Partial<Omit<CreatePostInput, 'campaign_id' | 'company_id'>>
): Promise<Post> {
  const db = getAdminDb()
  await db
    .collection(COLLECTION)
    .doc(id)
    .update({
      ...removeUndefined(data),
      updated_at: FieldValue.serverTimestamp(),
    })

  const snapshot = await db.collection(COLLECTION).doc(id).get()
  return { id, ...snapshot.data() } as Post
}

/**
 * Activate posts (set active: true and status: scheduled)
 */
export async function activatePosts(postIds: string[]): Promise<number> {
  if (postIds.length === 0) return 0

  const db = getAdminDb()
  const batch = db.batch()

  for (const postId of postIds) {
    const docRef = db.collection(COLLECTION).doc(postId)
    batch.update(docRef, {
      active: true,
      status: 'scheduled',
      updated_at: FieldValue.serverTimestamp(),
    })
  }

  await batch.commit()
  return postIds.length
}

/**
 * Delete post
 */
export async function deletePost(id: string): Promise<void> {
  const db = getAdminDb()
  await db.collection(COLLECTION).doc(id).delete()
}

/**
 * Delete all posts for a campaign
 */
export async function deletePostsByCampaignId(
  campaignId: string
): Promise<number> {
  const posts = await getPostsByCampaignId(campaignId)
  if (posts.length === 0) return 0

  const db = getAdminDb()
  const batch = db.batch()

  for (const post of posts) {
    batch.delete(db.collection(COLLECTION).doc(post.id))
  }

  await batch.commit()
  return posts.length
}
