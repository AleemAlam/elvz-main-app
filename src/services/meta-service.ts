/**
 * Meta Service
 * Handles all Meta (Facebook/Instagram) Graph API interactions
 */

// ============================================================================
// Configuration
// ============================================================================

const META_GRAPH_API_VERSION = 'v22.0'
const META_GRAPH_API_BASE = `https://graph.facebook.com/${META_GRAPH_API_VERSION}`

// ============================================================================
// Types
// ============================================================================

export type MetaTokenResponse = {
  access_token: string
  token_type: string
  expires_in?: number
}

export type MetaErrorResponse = {
  error: {
    message: string
    type: string
    code: number
    fbtrace_id?: string
  }
}

export type InstagramBusinessAccount = {
  id: string
  username: string
  profile_picture_url?: string
}

export type FacebookPage = {
  id: string
  name: string
  access_token: string
  instagram_business_account?: InstagramBusinessAccount
}

export type FacebookAccountsResponse = {
  data: FacebookPage[]
  paging?: {
    cursors: {
      before: string
      after: string
    }
    next?: string
  }
}

// ============================================================================
// OAuth Token Methods
// ============================================================================

/**
 * Exchange an OAuth authorization code for a short-lived access token
 */
export async function exchangeCodeForToken(code: string): Promise<string> {
  const params = new URLSearchParams({
    client_id: process.env.NEXT_PUBLIC_FB_CLIENT_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    redirect_uri: process.env.NEXT_PUBLIC_FB_REDIRECT_URI!,
    code,
  })

  const response = await fetch(
    `${META_GRAPH_API_BASE}/oauth/access_token?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Token exchange error:', errorData)
    throw new MetaApiError('Failed to exchange code for token', errorData.error)
  }

  const data = (await response.json()) as MetaTokenResponse
  return data.access_token
}

/**
 * Exchange a short-lived token for a long-lived token (valid for 60 days)
 */
export async function exchangeForLongLivedToken(
  shortLivedToken: string
): Promise<string> {
  const params = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: process.env.NEXT_PUBLIC_FB_CLIENT_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    fb_exchange_token: shortLivedToken,
  })

  const response = await fetch(
    `${META_GRAPH_API_BASE}/oauth/access_token?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Long-lived token exchange error:', errorData)
    throw new MetaApiError('Failed to get long-lived token', errorData.error)
  }

  const data = (await response.json()) as MetaTokenResponse
  return data.access_token
}

/**
 * Complete OAuth flow: exchange code and get long-lived token
 */
export async function completeOAuthFlow(code: string): Promise<string> {
  const shortLivedToken = await exchangeCodeForToken(code)
  const longLivedToken = await exchangeForLongLivedToken(shortLivedToken)
  return longLivedToken
}

// ============================================================================
// Account & Page Methods
// ============================================================================

/**
 * Fetch Facebook Pages and their linked Instagram Business Accounts
 */
export async function fetchPagesWithInstagram(
  accessToken: string
): Promise<FacebookPage[]> {
  const params = new URLSearchParams({
    access_token: accessToken,
    fields:
      'name,access_token,instagram_business_account{id,username,profile_picture_url}',
  })

  const response = await fetch(`${META_GRAPH_API_BASE}/me/accounts?${params}`)

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Accounts fetch error:', errorData)
    throw new MetaApiError('Failed to fetch accounts', errorData.error)
  }

  const data = (await response.json()) as FacebookAccountsResponse
  return data.data
}

/**
 * Get pages that have a connected Instagram Business Account
 */
export async function getConnectedInstagramAccounts(
  accessToken: string
): Promise<FacebookPage[]> {
  const pages = await fetchPagesWithInstagram(accessToken)
  return pages.filter((page) => page.instagram_business_account)
}

// ============================================================================
// Instagram Graph API Methods
// ============================================================================

export type InstagramMediaItem = {
  id: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
  like_count?: number
  comments_count?: number
}

export type InstagramMediaResponse = {
  data: InstagramMediaItem[]
  paging?: {
    cursors: {
      before: string
      after: string
    }
    next?: string
  }
}

export type InstagramUserProfile = {
  id: string
  username: string
  name?: string
  biography?: string
  profile_picture_url?: string
  followers_count?: number
  follows_count?: number
  media_count?: number
  website?: string
}

/**
 * Fetch Instagram user profile using Instagram Business Account ID
 */
export async function fetchInstagramProfile(
  instagramUserId: string,
  accessToken: string
): Promise<InstagramUserProfile> {
  const params = new URLSearchParams({
    access_token: accessToken,
    fields:
      'id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count,website',
  })

  const response = await fetch(
    `${META_GRAPH_API_BASE}/${instagramUserId}?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Instagram profile fetch error:', errorData)
    throw new MetaApiError('Failed to fetch Instagram profile', errorData.error)
  }

  return response.json() as Promise<InstagramUserProfile>
}

/**
 * Fetch Instagram media (posts) using Instagram Business Account ID
 */
export async function fetchInstagramMedia(
  instagramUserId: string,
  accessToken: string,
  limit = 25
): Promise<InstagramMediaItem[]> {
  const params = new URLSearchParams({
    access_token: accessToken,
    fields:
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
    limit: limit.toString(),
  })

  const response = await fetch(
    `${META_GRAPH_API_BASE}/${instagramUserId}/media?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Instagram media fetch error:', errorData)
    throw new MetaApiError('Failed to fetch Instagram media', errorData.error)
  }

  const data = (await response.json()) as InstagramMediaResponse
  return data.data
}

/**
 * Fetch Instagram insights for a specific media item
 */
export async function fetchMediaInsights(
  mediaId: string,
  accessToken: string,
  metrics: string[] = ['impressions', 'reach', 'engagement', 'saved']
): Promise<Record<string, number>> {
  const params = new URLSearchParams({
    access_token: accessToken,
    metric: metrics.join(','),
  })

  const response = await fetch(
    `${META_GRAPH_API_BASE}/${mediaId}/insights?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Media insights fetch error:', errorData)
    throw new MetaApiError('Failed to fetch media insights', errorData.error)
  }

  const data = (await response.json()) as {
    data: Array<{ name: string; values: Array<{ value: number }> }>
  }

  // Transform to simple key-value object
  const insights: Record<string, number> = {}
  for (const metric of data.data) {
    insights[metric.name] = metric.values[0]?.value ?? 0
  }

  return insights
}

// ============================================================================
// Instagram Followers Methods
// ============================================================================

export type InstagramFollower = {
  id: string
  username: string
}

export type InstagramFollowersResponse = {
  data: InstagramFollower[]
  paging?: {
    cursors: {
      before: string
      after: string
    }
    next?: string
  }
}

/**
 * Fetch followers of an Instagram Business Account
 * Note: Requires instagram_business_manage_messages permission
 * Returns up to 100 followers per call, use paging for more
 */
export async function fetchInstagramFollowers(
  instagramUserId: string,
  accessToken: string,
  limit = 100,
  after?: string
): Promise<{ followers: InstagramFollower[]; nextCursor?: string }> {
  const params = new URLSearchParams({
    access_token: accessToken,
    limit: limit.toString(),
  })

  if (after) {
    params.set('after', after)
  }

  const response = await fetch(
    `${META_GRAPH_API_BASE}/${instagramUserId}/followers?${params}`
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Followers fetch error:', errorData)
    throw new MetaApiError('Failed to fetch followers', errorData.error)
  }

  const data = (await response.json()) as InstagramFollowersResponse

  return {
    followers: data.data,
    nextCursor: data.paging?.cursors?.after,
  }
}

/**
 * Fetch all followers (handles pagination)
 * Use with caution - may be slow for accounts with many followers
 */
export async function fetchAllInstagramFollowers(
  instagramUserId: string,
  accessToken: string,
  maxFollowers = 1000
): Promise<InstagramFollower[]> {
  const allFollowers: InstagramFollower[] = []
  let cursor: string | undefined

  while (allFollowers.length < maxFollowers) {
    const { followers, nextCursor } = await fetchInstagramFollowers(
      instagramUserId,
      accessToken,
      100,
      cursor
    )

    allFollowers.push(...followers)

    if (!nextCursor || followers.length === 0) {
      break
    }

    cursor = nextCursor
  }

  return allFollowers.slice(0, maxFollowers)
}

// ============================================================================
// Instagram Direct Messaging Methods
// ============================================================================

export type InstagramMessageResponse = {
  recipient_id: string
  message_id: string
}

/**
 * Send a direct message to an Instagram user
 * Note: Requires instagram_business_manage_messages permission
 * The recipient must be a follower or have messaged the account first
 */
export async function sendInstagramDirectMessage(
  instagramUserId: string,
  recipientId: string,
  messageText: string,
  accessToken: string
): Promise<InstagramMessageResponse> {
  const response = await fetch(
    `${META_GRAPH_API_BASE}/${instagramUserId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text: messageText },
        access_token: accessToken,
      }),
    }
  )

  if (!response.ok) {
    const errorData = (await response.json()) as MetaErrorResponse
    console.error('[Meta Service] Send DM error:', errorData)
    throw new MetaApiError('Failed to send direct message', errorData.error)
  }

  return response.json() as Promise<InstagramMessageResponse>
}

/**
 * Send a welcome message to a new follower
 * Wrapper with logging for the welcome message use case
 */
export async function sendWelcomeMessage(
  instagramUserId: string,
  followerId: string,
  followerUsername: string,
  messageTemplate: string,
  accessToken: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    // Replace template variables
    const personalizedMessage = messageTemplate
      .replace(/\{\{username\}\}/g, followerUsername)
      .replace(/\{\{name\}\}/g, followerUsername)

    const result = await sendInstagramDirectMessage(
      instagramUserId,
      followerId,
      personalizedMessage,
      accessToken
    )

    console.warn(
      `[Meta Service] ✅ Welcome message sent to @${followerUsername}`
    )

    return { success: true, messageId: result.message_id }
  } catch (error) {
    const errorMessage =
      error instanceof MetaApiError ? error.message : 'Unknown error'
    console.error(
      `[Meta Service] ❌ Failed to send welcome to @${followerUsername}:`,
      errorMessage
    )

    return { success: false, error: errorMessage }
  }
}

// ============================================================================
// Error Handling
// ============================================================================

export class MetaApiError extends Error {
  public code: number
  public type: string
  public fbTraceId?: string

  constructor(message: string, errorData?: MetaErrorResponse['error']) {
    super(message)
    this.name = 'MetaApiError'
    this.code = errorData?.code ?? 0
    this.type = errorData?.type ?? 'unknown'
    this.fbTraceId = errorData?.fbtrace_id
  }
}

// ============================================================================
// URL Builders (for client-side OAuth)
// ============================================================================

/**
 * Generate Facebook OAuth URL for "Login for Business" flow
 */
export function buildFacebookOAuthUrl(state: string): string {
  const clientId = process.env.NEXT_PUBLIC_FB_CLIENT_ID
  const redirectUri = process.env.NEXT_PUBLIC_FB_REDIRECT_URI
  const configId = process.env.NEXT_PUBLIC_FB_CONFIG_ID

  if (!clientId || !redirectUri || !configId) {
    throw new Error('Missing Facebook OAuth environment variables')
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    config_id: configId,
    response_type: 'code',
    override_default_response_type: 'true',
  })

  return `https://www.facebook.com/${META_GRAPH_API_VERSION}/dialog/oauth?${params}`
}
