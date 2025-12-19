import { StateGraph } from '@langchain/langgraph'
import { runActor } from '@/agents/tools/apify'
import { InstagramFetcherState } from '../utils/state'
import { TInstagramFetcherState } from '../utils/type'

export const instagramFetcherGraph = new StateGraph(InstagramFetcherState)
  .addNode('processNode', processNode)
  .addEdge('__start__', 'processNode')
  .addEdge('processNode', '__end__')

async function processNode(input: TInstagramFetcherState) {
  const {
    input: { url },
  } = input
  console.warn('[InstagramFetcher] Processing URL:', url)

  // Validate URL contains instagram
  if (!url.toLowerCase().includes('instagram.com')) {
    console.error('[InstagramFetcher] Invalid URL - not an Instagram URL:', url)
    return { ...input, data: null, done: true }
  }

  // Extract username from URL
  const username = extractUsername(url)
  if (!username) {
    console.error(
      '[InstagramFetcher] Could not extract username from URL:',
      url
    )
    return { ...input, data: null, done: true }
  }

  console.warn('[InstagramFetcher] Extracted username:', username)

  try {
    // Call Apify Instagram scraper
    const profiles = await runActor<Record<string, unknown>>(
      'apify/instagram-profile-scraper',
      { usernames: [username] }
    )

    // runActor returns an array - extract first item
    if (!profiles || profiles.length === 0) {
      console.error(
        '[InstagramFetcher] No profile data returned for:',
        username
      )
      return { ...input, data: null, done: true }
    }

    const profileData = profiles[0]
    console.warn(
      '[InstagramFetcher] Successfully fetched profile:',
      profileData.username || username
    )
    console.warn('[InstagramFetcher] Followers:', profileData.followersCount)
    console.warn('[InstagramFetcher] Posts count:', profileData.postsCount)

    return { ...input, data: profileData, done: true }
  } catch (error) {
    console.error('[InstagramFetcher] Error fetching Instagram data:', error)
    return { ...input, data: null, done: true }
  }
}

/**
 * Extract username from various Instagram URL formats
 * Handles:
 * - https://www.instagram.com/username
 * - https://instagram.com/username/
 * - instagram.com/username?igsh=xxx
 * - www.instagram.com/username/
 */
function extractUsername(url: string): string | null {
  try {
    // Remove protocol
    let cleaned = url
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/^instagram\.com\//, '')

    // Remove query params
    cleaned = cleaned.split('?')[0]

    // Remove trailing slashes and get first path segment
    cleaned = cleaned.split('/').filter(Boolean)[0] || ''

    // Validate username (Instagram usernames: letters, numbers, periods, underscores)
    if (!cleaned || cleaned.length === 0) {
      return null
    }

    // Skip common non-username paths
    const invalidPaths = [
      'p',
      'reel',
      'reels',
      'stories',
      'explore',
      'accounts',
      'direct',
    ]
    if (invalidPaths.includes(cleaned.toLowerCase())) {
      return null
    }

    return cleaned
  } catch {
    return null
  }
}
