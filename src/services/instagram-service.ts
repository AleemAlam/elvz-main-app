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
  writeBatch,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

// ============================================================================
// Types
// ============================================================================

export type InstagramProfile = {
  id: string
  companyId: string
  username: string
  fullName?: string
  biography?: string
  profilePicUrl?: string
  followersCount?: number
  followingCount?: number
  postsCount?: number
  isVerified?: boolean
  externalUrl?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CreateInstagramProfileInput = {
  companyId: string
  username: string
  fullName?: string
  biography?: string
  profilePicUrl?: string
  followersCount?: number
  followingCount?: number
  postsCount?: number
  isVerified?: boolean
  externalUrl?: string
}

export type InstagramPost = {
  id: string
  profileId: string
  companyId: string
  postId: string
  type: 'image' | 'video' | 'carousel'
  caption?: string
  url: string
  displayUrl?: string
  likesCount?: number
  commentsCount?: number
  timestamp?: Timestamp
  createdAt: Timestamp
}

export type CreateInstagramPostInput = {
  profileId: string
  companyId: string
  postId: string
  type: 'image' | 'video' | 'carousel'
  caption?: string
  url: string
  displayUrl?: string
  likesCount?: number
  commentsCount?: number
  timestamp?: Date
}

// ============================================================================
// Instagram Profile Service
// ============================================================================

const PROFILES_COLLECTION = 'instagram_profiles'
const POSTS_COLLECTION = 'instagram_posts'

/**
 * Create Instagram profile
 */
export async function createInstagramProfile(
  input: CreateInstagramProfileInput
): Promise<InstagramProfile> {
  const docRef = await addDoc(collection(db, PROFILES_COLLECTION), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  const snapshot = await getDoc(docRef)
  return { id: docRef.id, ...snapshot.data() } as InstagramProfile
}

/**
 * Get Instagram profile by company ID
 */
export async function getInstagramProfileByCompanyId(
  companyId: string
): Promise<InstagramProfile | null> {
  const q = query(
    collection(db, PROFILES_COLLECTION),
    where('companyId', '==', companyId)
  )
  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as InstagramProfile
}

/**
 * Create Instagram profile from Apify data
 */
export async function createInstagramProfileFromApify(
  companyId: string,
  apifyData: Record<string, unknown>
): Promise<InstagramProfile> {
  const input: CreateInstagramProfileInput = {
    companyId,
    username: String(apifyData.username || ''),
    fullName: apifyData.fullName as string | undefined,
    biography: apifyData.biography as string | undefined,
    profilePicUrl: apifyData.profilePicUrl as string | undefined,
    followersCount: apifyData.followersCount as number | undefined,
    followingCount: apifyData.followingCount as number | undefined,
    postsCount: apifyData.postsCount as number | undefined,
    isVerified: apifyData.verified as boolean | undefined,
    externalUrl: apifyData.externalUrl as string | undefined,
  }

  return createInstagramProfile(input)
}

// ============================================================================
// Instagram Post Service
// ============================================================================

/**
 * Create Instagram posts in batch
 */
export async function createInstagramPostsBatch(
  profileId: string,
  companyId: string,
  posts: Array<Record<string, unknown>>
): Promise<number> {
  if (posts.length === 0) return 0

  const batch = writeBatch(db)

  for (const post of posts) {
    const docRef = doc(collection(db, POSTS_COLLECTION))
    batch.set(docRef, {
      profileId,
      companyId,
      postId: String(post.id || post.shortCode || ''),
      type: post.type || 'image',
      caption: post.caption,
      url: post.url,
      displayUrl: post.displayUrl,
      likesCount: post.likesCount,
      commentsCount: post.commentsCount,
      timestamp: post.timestamp ? new Date(post.timestamp as string) : null,
      createdAt: serverTimestamp(),
    })
  }

  await batch.commit()
  return posts.length
}

/**
 * Get Instagram posts by profile ID
 */
export async function getInstagramPostsByProfileId(
  profileId: string
): Promise<InstagramPost[]> {
  const q = query(
    collection(db, POSTS_COLLECTION),
    where('profileId', '==', profileId)
  )
  const snapshot = await getDocs(q)

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as InstagramPost
  )
}
