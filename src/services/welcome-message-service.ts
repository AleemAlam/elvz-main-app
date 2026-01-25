/**
 * Welcome Message Service
 * Manages welcome message configurations and tracking for Instagram connections
 */

import { getAdminDb } from '@/lib/firebase-admin'
import { FieldValue, Timestamp } from 'firebase-admin/firestore'

// ============================================================================
// Types
// ============================================================================

export type WelcomeMessageConfig = {
  id: string
  connection_id: string
  user_id: string
  instagram_user_id: string
  enabled: boolean
  message_template: string
  messages_sent_count: number
  last_check_at?: Timestamp
  created_at: Timestamp
  updated_at: Timestamp
}

export type CreateWelcomeConfigInput = {
  connection_id: string
  user_id: string
  instagram_user_id: string
  message_template: string
  enabled?: boolean
}

export type UpdateWelcomeConfigInput = {
  enabled?: boolean
  message_template?: string
  last_check_at?: Date
  messages_sent_count?: number
}

export type WelcomedFollower = {
  id: string
  connection_id: string
  follower_id: string
  follower_username: string
  message_id?: string
  sent_at: Timestamp
}

// ============================================================================
// Collections
// ============================================================================

const CONFIG_COLLECTION = 'instagram_welcome_configs'
const WELCOMED_COLLECTION = 'instagram_welcomed_followers'

// Default welcome message template
export const DEFAULT_WELCOME_MESSAGE = `Hey there! 👋

Thanks for reaching out! I'm excited to connect with you.

How can I help you today?`

// ============================================================================
// Welcome Config Service
// ============================================================================

/**
 * Helper to remove undefined values
 */
function removeUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T
}

/**
 * Create a new welcome message configuration
 */
export async function createWelcomeConfig(
  input: CreateWelcomeConfigInput
): Promise<WelcomeMessageConfig> {
  const db = getAdminDb()

  // Check if config already exists for this connection
  const existing = await getWelcomeConfigByConnectionId(input.connection_id)
  if (existing) {
    return existing
  }

  const docRef = await db.collection(CONFIG_COLLECTION).add({
    ...removeUndefined(input),
    enabled: input.enabled ?? false,
    messages_sent_count: 0,
    created_at: FieldValue.serverTimestamp(),
    updated_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as WelcomeMessageConfig
}

/**
 * Get welcome config by connection ID
 */
export async function getWelcomeConfigByConnectionId(
  connectionId: string
): Promise<WelcomeMessageConfig | null> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(CONFIG_COLLECTION)
    .where('connection_id', '==', connectionId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as WelcomeMessageConfig
}

/**
 * Get welcome config by Instagram User ID
 */
export async function getWelcomeConfigByInstagramId(
  instagramUserId: string
): Promise<WelcomeMessageConfig | null> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(CONFIG_COLLECTION)
    .where('instagram_user_id', '==', instagramUserId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as WelcomeMessageConfig
}

/**
 * Get welcome config by ID
 */
export async function getWelcomeConfigById(
  configId: string
): Promise<WelcomeMessageConfig | null> {
  const db = getAdminDb()
  const doc = await db.collection(CONFIG_COLLECTION).doc(configId).get()

  if (!doc.exists) {
    return null
  }

  return { id: doc.id, ...doc.data() } as WelcomeMessageConfig
}

/**
 * Get all enabled welcome configs
 */
export async function getEnabledWelcomeConfigs(): Promise<
  WelcomeMessageConfig[]
> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(CONFIG_COLLECTION)
    .where('enabled', '==', true)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as WelcomeMessageConfig
  )
}

/**
 * Get welcome configs by user ID
 */
export async function getWelcomeConfigsByUserId(
  userId: string
): Promise<WelcomeMessageConfig[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(CONFIG_COLLECTION)
    .where('user_id', '==', userId)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as WelcomeMessageConfig
  )
}

/**
 * Update welcome config
 */
export async function updateWelcomeConfig(
  configId: string,
  input: UpdateWelcomeConfigInput
): Promise<WelcomeMessageConfig | null> {
  const db = getAdminDb()
  const docRef = db.collection(CONFIG_COLLECTION).doc(configId)
  const doc = await docRef.get()

  if (!doc.exists) {
    return null
  }

  const updateData: Record<string, unknown> = {
    ...removeUndefined(input),
    updated_at: FieldValue.serverTimestamp(),
  }

  // Convert Date to Timestamp if present
  if (input.last_check_at) {
    updateData.last_check_at = Timestamp.fromDate(input.last_check_at)
  }

  await docRef.update(updateData)

  const updatedDoc = await docRef.get()
  return { id: docRef.id, ...updatedDoc.data() } as WelcomeMessageConfig
}

/**
 * Increment messages sent count
 */
export async function incrementMessagesSentCount(
  configId: string,
  count = 1
): Promise<void> {
  const db = getAdminDb()
  await db
    .collection(CONFIG_COLLECTION)
    .doc(configId)
    .update({
      messages_sent_count: FieldValue.increment(count),
      updated_at: FieldValue.serverTimestamp(),
    })
}

/**
 * Delete welcome config
 */
export async function deleteWelcomeConfig(configId: string): Promise<boolean> {
  const db = getAdminDb()
  const docRef = db.collection(CONFIG_COLLECTION).doc(configId)
  const doc = await docRef.get()

  if (!doc.exists) {
    return false
  }

  await docRef.delete()
  return true
}

// ============================================================================
// Welcomed Conversations Tracking (for webhook-based first message welcome)
// ============================================================================

const WELCOMED_CONVERSATIONS_COLLECTION = 'instagram_welcomed_conversations'

export type WelcomedConversation = {
  id: string
  connection_id: string
  sender_id: string
  message_id?: string
  sent_at: Timestamp
}

/**
 * Record that a conversation has been welcomed (first message received and replied)
 */
export async function recordWelcomedConversation(input: {
  connection_id: string
  sender_id: string
  message_id?: string
}): Promise<WelcomedConversation> {
  const db = getAdminDb()

  const docRef = await db.collection(WELCOMED_CONVERSATIONS_COLLECTION).add({
    ...input,
    sent_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as WelcomedConversation
}

/**
 * Check if a sender has already been welcomed in this connection
 */
export async function hasConversationBeenWelcomed(
  connectionId: string,
  senderId: string
): Promise<boolean> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_CONVERSATIONS_COLLECTION)
    .where('connection_id', '==', connectionId)
    .where('sender_id', '==', senderId)
    .limit(1)
    .get()

  return !snapshot.empty
}

/**
 * Get count of welcomed conversations
 */
export async function getWelcomedConversationsCount(
  connectionId: string
): Promise<number> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_CONVERSATIONS_COLLECTION)
    .where('connection_id', '==', connectionId)
    .count()
    .get()

  return snapshot.data().count
}

// ============================================================================
// Legacy Welcomed Followers Tracking (kept for backwards compatibility)
// ============================================================================

/**
 * Record that a follower has been welcomed
 * @deprecated Use recordWelcomedConversation instead
 */
export async function recordWelcomedFollower(input: {
  connection_id: string
  follower_id: string
  follower_username: string
  message_id?: string
}): Promise<WelcomedFollower> {
  const db = getAdminDb()

  const docRef = await db.collection(WELCOMED_COLLECTION).add({
    ...input,
    sent_at: FieldValue.serverTimestamp(),
  })

  const snapshot = await docRef.get()
  return { id: docRef.id, ...snapshot.data() } as WelcomedFollower
}

/**
 * Check if a follower has already been welcomed
 * @deprecated Use hasConversationBeenWelcomed instead
 */
export async function hasFollowerBeenWelcomed(
  connectionId: string,
  followerId: string
): Promise<boolean> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_COLLECTION)
    .where('connection_id', '==', connectionId)
    .where('follower_id', '==', followerId)
    .limit(1)
    .get()

  return !snapshot.empty
}

/**
 * Get all welcomed follower IDs for a connection
 * @deprecated
 */
export async function getWelcomedFollowerIds(
  connectionId: string
): Promise<Set<string>> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_COLLECTION)
    .where('connection_id', '==', connectionId)
    .select('follower_id')
    .get()

  return new Set(snapshot.docs.map((doc) => doc.data().follower_id))
}

/**
 * Get welcomed followers with details (for UI/stats)
 * @deprecated
 */
export async function getWelcomedFollowers(
  connectionId: string,
  limit = 50
): Promise<WelcomedFollower[]> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_COLLECTION)
    .where('connection_id', '==', connectionId)
    .orderBy('sent_at', 'desc')
    .limit(limit)
    .get()

  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as WelcomedFollower
  )
}

/**
 * Get count of welcomed followers
 * @deprecated Use getWelcomedConversationsCount instead
 */
export async function getWelcomedFollowersCount(
  connectionId: string
): Promise<number> {
  const db = getAdminDb()
  const snapshot = await db
    .collection(WELCOMED_COLLECTION)
    .where('connection_id', '==', connectionId)
    .count()
    .get()

  return snapshot.data().count
}
