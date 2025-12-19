import { z } from 'zod'

const ConfidenceLevel = z.enum(['high', 'medium', 'low', 'not_found'])

/**
 * Enhanced social link with username, follower info, and verification status
 */
const SocialLink = z.object({
  url: z
    .string()
    .nullable()
    .describe('The full URL to the social media profile'),
  username: z
    .string()
    .nullable()
    .describe('The username/handle extracted from the URL'),
  confidence: ConfidenceLevel.describe(
    'Confidence that this is the official brand profile'
  ),
  source: z.string().nullable().describe('Where this link was found'),
  reasoning: z
    .string()
    .describe('Why this is believed to be the official profile'),
  verified: z
    .boolean()
    .default(false)
    .describe('Whether the profile appears to be verified/official'),
  followerCount: z
    .string()
    .nullable()
    .describe('Approximate follower count if available'),
})

export const SocialLinksSchema = z.object({
  website: SocialLink.describe("The brand's official website"),
  instagram: SocialLink.describe("The brand's Instagram profile (@username)"),
  facebook: SocialLink.describe("The brand's Facebook page"),
  tiktok: SocialLink.describe("The brand's TikTok profile (@username)"),
  linkedin: SocialLink.describe("The brand's LinkedIn company page"),
  x: SocialLink.describe("The brand's Twitter/X profile (@username)"),
  youtube: SocialLink.describe("The brand's YouTube channel"),
  pinterest: SocialLink.describe("The brand's Pinterest profile"),
  threads: SocialLink.describe("The brand's Threads profile (@username)"),
})

/**
 * Patterns to validate social media URLs
 */
export const SOCIAL_URL_PATTERNS = {
  instagram: /^https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+\/?$/,
  facebook: /^https?:\/\/(www\.)?(facebook|fb)\.com\/[a-zA-Z0-9.]+\/?$/,
  tiktok: /^https?:\/\/(www\.)?tiktok\.com\/@?[a-zA-Z0-9._]+\/?$/,
  linkedin:
    /^https?:\/\/(www\.)?linkedin\.com\/(company|in)\/[a-zA-Z0-9-]+\/?$/,
  x: /^https?:\/\/(www\.)?(twitter|x)\.com\/[a-zA-Z0-9_]+\/?$/,
  youtube:
    /^https?:\/\/(www\.)?youtube\.com\/(@?[a-zA-Z0-9_-]+|channel\/[a-zA-Z0-9_-]+|c\/[a-zA-Z0-9_-]+)\/?$/,
  pinterest: /^https?:\/\/(www\.)?pinterest\.com\/[a-zA-Z0-9_]+\/?$/,
  threads: /^https?:\/\/(www\.)?threads\.net\/@?[a-zA-Z0-9._]+\/?$/,
}

/**
 * Extract username from social media URL
 */
export function extractUsername(
  url: string,
  platform: keyof typeof SOCIAL_URL_PATTERNS
): string | null {
  if (!url) return null

  try {
    const urlObj = new URL(url)
    const path = urlObj.pathname.replace(/^\/+|\/+$/g, '')

    switch (platform) {
      case 'instagram':
      case 'tiktok':
      case 'threads':
        return path.replace('@', '') || null
      case 'facebook':
        return path || null
      case 'linkedin':
        return path.replace('company/', '').replace('in/', '') || null
      case 'x':
        return path || null
      case 'youtube':
        if (path.startsWith('@')) return path
        if (path.startsWith('c/')) return path.replace('c/', '')
        if (path.startsWith('channel/')) return path
        return path || null
      case 'pinterest':
        return path || null
      default:
        return null
    }
  } catch {
    return null
  }
}
