import { getAdminDb, getAdminStorage } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type InstagramProfile = {
  id: string
  company_id: string
  user_id: string
  username: string
  fullName?: string
  biography?: string
  followersCount?: number
  followsCount?: number
  postsCount?: number
  isBusinessAccount?: boolean
  verified?: boolean
  profilePicUrl?: string
  profilePicUrlHD?: string
  storedProfilePicUrl?: string // Our Firebase Storage URL
  businessCategoryName?: string
  externalUrl?: string
  externalUrls?: string[]
  relatedProfiles?: string[]
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateInstagramProfileInput = {
  company_id: string
  user_id: string
  username: string
  fullName?: string
  biography?: string
  followersCount?: number
  followsCount?: number
  postsCount?: number
  isBusinessAccount?: boolean
  verified?: boolean
  profilePicUrl?: string
  profilePicUrlHD?: string
  storedProfilePicUrl?: string
  businessCategoryName?: string
  externalUrl?: string
  externalUrls?: string[]
  relatedProfiles?: string[]
}

export type InstagramPost = {
  id: string
  profile_id: string
  company_id: string
  user_id: string
  postId: string
  type: 'Image' | 'Video' | 'Carousel'
  shortCode?: string
  caption?: string
  hashtags?: string[]
  mentions?: string[]
  url: string
  displayUrl?: string
  storedMediaUrl?: string // Our Firebase Storage URL for image/video thumbnail
  images?: string[]
  videoUrl?: string
  likesCount?: number
  commentsCount?: number
  videoViewCount?: number
  timestamp?: Timestamp
  isPinned?: boolean
  taggedUsers?: string[]
  created_at: Timestamp
}

export type CreateInstagramPostInput = {
  profile_id: string
  company_id: string
  user_id: string
  postId: string
  type: 'Image' | 'Video' | 'Carousel'
  shortCode?: string
  caption?: string
  hashtags?: string[]
  mentions?: string[]
  url: string
  displayUrl?: string
  storedMediaUrl?: string
  images?: string[]
  videoUrl?: string
  likesCount?: number
  commentsCount?: number
  videoViewCount?: number
  timestamp?: Date
  isPinned?: boolean
  taggedUsers?: string[]
}

// ============================================================================
// Storage Helper for Media
// ============================================================================

/**
 * Download image from URL and upload to Firebase Storage
 * Returns the public URL of the stored file
 */
async function downloadAndStoreMedia(
  sourceUrl: string,
  storagePath: string
): Promise<string | null> {
  try {
    // Fetch the image
    const response = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Bot/1.0)',
      },
    })

    if (!response.ok) {
      console.warn(`Failed to fetch media: ${response.status}`)
      return null
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg'
    const buffer = Buffer.from(await response.arrayBuffer())

    // Upload to Firebase Storage
    const storage = getAdminStorage()
    const bucket = storage.bucket()
    const file = bucket.file(storagePath)

    await file.save(buffer, {
      contentType,
      metadata: {
        cacheControl: 'public, max-age=31536000',
      },
    })

    // Make public
    await file.makePublic()

    return `https://storage.googleapis.com/${bucket.name}/${storagePath}`
  } catch (error) {
    console.error('Error storing media:', error)
    return null
  }
}

// ============================================================================
// Instagram Profile Service
// ============================================================================

const PROFILES_COLLECTION = 'instagram_profiles'
const POSTS_COLLECTION = 'instagram_posts'

/**
 * Helper to remove undefined values (Firestore doesn't accept them)
 */
function removeUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T
}

/**
 * Create Instagram profile
 */
export async function createInstagramProfile(
  input: CreateInstagramProfileInput
): Promise<InstagramProfile> {
  const db = getAdminDb()
  const cleanInput = removeUndefined(input)
  const docRef = await db.collection(PROFILES_COLLECTION).add({
    ...cleanInput,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as InstagramProfile
}

/**
 * Get Instagram profile by company ID
 */
export async function getInstagramProfileByCompanyId(
  companyId: string
): Promise<InstagramProfile | null> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(PROFILES_COLLECTION)
    .where('company_id', '==', companyId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as InstagramProfile
}

/**
 * Create Instagram profile from Apify data
 * Downloads and stores profile picture
 */
export async function createInstagramProfileFromApify(
  companyId: string,
  userId: string,
  apifyData: Record<string, unknown>
): Promise<InstagramProfile> {
  const username = String(apifyData.username || '')

  // Try to store profile picture
  let storedProfilePicUrl: string | undefined
  const profilePicUrl = (apifyData.profilePicUrlHD ||
    apifyData.profilePicUrl) as string | undefined
  if (profilePicUrl) {
    const storagePath = `instagram/${companyId}/profile_${username}.jpg`
    const storedUrl = await downloadAndStoreMedia(profilePicUrl, storagePath)
    if (storedUrl) {
      storedProfilePicUrl = storedUrl
    }
  }

  const input: CreateInstagramProfileInput = {
    company_id: companyId,
    user_id: userId,
    username,
    fullName: apifyData.fullName as string | undefined,
    biography: apifyData.biography as string | undefined,
    followersCount: apifyData.followersCount as number | undefined,
    followsCount: apifyData.followsCount as number | undefined,
    postsCount: apifyData.postsCount as number | undefined,
    isBusinessAccount: apifyData.isBusinessAccount as boolean | undefined,
    verified: apifyData.verified as boolean | undefined,
    profilePicUrl: apifyData.profilePicUrl as string | undefined,
    profilePicUrlHD: apifyData.profilePicUrlHD as string | undefined,
    storedProfilePicUrl,
    businessCategoryName: apifyData.businessCategoryName as string | undefined,
    externalUrl: apifyData.externalUrl as string | undefined,
    externalUrls: apifyData.externalUrls as string[] | undefined,
    relatedProfiles: (
      apifyData.relatedProfiles as Array<{ username: string }> | undefined
    )?.map((p) => p.username),
  }

  return createInstagramProfile(input)
}

// ============================================================================
// Instagram Post Service
// ============================================================================

/**
 * Create Instagram posts in batch
 * Downloads and stores media for each post
 */
export async function createInstagramPostsBatch(
  profileId: string,
  companyId: string,
  userId: string,
  posts: Array<Record<string, unknown>>
): Promise<number> {
  if (posts.length === 0) return 0

  const db = getAdminDb()
  const batch = db.batch()

  // Process posts - download and store media
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i]
    const docRef = db.collection(POSTS_COLLECTION).doc()

    // Map post type
    let postType: 'Image' | 'Video' | 'Carousel' = 'Image'
    const rawType = String(post.type || '').toLowerCase()
    if (rawType.includes('video')) postType = 'Video'
    else if (rawType.includes('carousel') || rawType.includes('sidecar'))
      postType = 'Carousel'

    const postId = String(post.id || post.shortCode || `post_${i}`)

    // Try to download and store the display image
    let storedMediaUrl: string | undefined
    const displayUrl = post.displayUrl as string | undefined
    if (displayUrl) {
      const storagePath = `instagram/${companyId}/posts/${postId}.jpg`
      const storedUrl = await downloadAndStoreMedia(displayUrl, storagePath)
      if (storedUrl) {
        storedMediaUrl = storedUrl
      }
    }

    const postData = removeUndefined({
      profile_id: profileId,
      company_id: companyId,
      user_id: userId,
      postId,
      type: postType,
      shortCode: post.shortCode as string | undefined,
      caption: post.caption as string | undefined,
      hashtags: post.hashtags as string[] | undefined,
      mentions: post.mentions as string[] | undefined,
      url: post.url as string | undefined,
      displayUrl: post.displayUrl as string | undefined,
      storedMediaUrl,
      images: post.images as string[] | undefined,
      videoUrl: post.videoUrl as string | undefined,
      likesCount: post.likesCount as number | undefined,
      commentsCount: post.commentsCount as number | undefined,
      videoViewCount: post.videoViewCount as number | undefined,
      timestamp: post.timestamp
        ? new Date(post.timestamp as string)
        : undefined,
      isPinned: post.isPinned as boolean | undefined,
      taggedUsers: (
        post.taggedUsers as Array<{ username: string }> | undefined
      )?.map((u) => u.username),
    })

    batch.set(docRef, {
      ...postData,
      created_at: FieldValue.serverTimestamp(),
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
  const db = getAdminDb()
  const snapshot = await db
    .collection(POSTS_COLLECTION)
    .where('profile_id', '==', profileId)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as InstagramPost
  )
}

/**
 * Get Instagram posts by company ID
 */
export async function getInstagramPostsByCompanyId(
  companyId: string
): Promise<InstagramPost[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(POSTS_COLLECTION)
    .where('company_id', '==', companyId)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as InstagramPost
  )
}

// ============================================================================
// Instagram OAuth Connection Service
// ============================================================================

const CONNECTIONS_COLLECTION = 'instagram_connections'

export type InstagramConnection = {
  id: string
  user_id: string
  company_id?: string
  instagram_user_id: string
  instagram_username: string
  page_name: string
  page_token: string // Facebook Page Token for API calls
  user_token: string // Long-lived user token
  profile_picture_url?: string
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateInstagramConnectionInput = {
  user_id: string
  company_id?: string
  instagram_user_id: string
  instagram_username: string
  page_name: string
  page_token: string
  user_token: string
  profile_picture_url?: string
}

/**
 * Save Instagram OAuth connection
 */
export async function saveInstagramConnection(
  input: CreateInstagramConnectionInput
): Promise<InstagramConnection> {
  const db = getAdminDb()

  // Check if connection already exists for this user + Instagram account
  const existingSnapshot = await db
    .collection(CONNECTIONS_COLLECTION)
    .where('user_id', '==', input.user_id)
    .where('instagram_user_id', '==', input.instagram_user_id)
    .limit(1)
    .get()

  if (!existingSnapshot.empty) {
    // Update existing connection
    const existingDoc = existingSnapshot.docs[0]
    await existingDoc.ref.update({
      ...removeUndefined(input),
      updated_at: FieldValue.serverTimestamp(),
    })
    const updatedSnapshot = await existingDoc.ref.get()
    return {
      id: existingDoc.id,
      ...updatedSnapshot.data(),
    } as InstagramConnection
  }

  // Create new connection
  const docRef = await db.collection(CONNECTIONS_COLLECTION).add({
    ...removeUndefined(input),
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as InstagramConnection
}

/**
 * Get Instagram connections by user ID
 */
export async function getInstagramConnectionsByUserId(
  userId: string
): Promise<InstagramConnection[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(CONNECTIONS_COLLECTION)
    .where('user_id', '==', userId)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as InstagramConnection
  )
}

/**
 * Get Instagram connection by ID
 */
export async function getInstagramConnectionById(
  connectionId: string
): Promise<InstagramConnection | null> {
  const db = getAdminDb()
  const doc = await db
    .collection(CONNECTIONS_COLLECTION)
    .doc(connectionId)
    .get()

  if (!doc.exists) {
    return null
  }

  return { id: doc.id, ...doc.data() } as InstagramConnection
}

/**
 * Delete Instagram connection
 */
export async function deleteInstagramConnection(
  connectionId: string
): Promise<boolean> {
  const db = getAdminDb()
  const docRef = db.collection(CONNECTIONS_COLLECTION).doc(connectionId)
  const doc = await docRef.get()

  if (!doc.exists) {
    return false
  }

  await docRef.delete()
  return true
}
