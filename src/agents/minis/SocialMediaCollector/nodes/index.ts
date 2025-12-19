import { StateGraph } from '@langchain/langgraph'
import { searchWeb } from '@/agents/tools/tavily'
import { LLM } from '@/agents/tools/llm'
import { LLMModels } from '@/types'
import { SocialLinksSchema, SOCIAL_URL_PATTERNS } from '../utils/schema'
import { TSocialMediaCollectorState } from '../utils/type'
import { SocialMediaCollectorState } from '../utils/state'
import { SOCIAL_MEDIA_COLLECTOR_PROMPT } from '../utils/prompt'

// Social media link patterns for extraction from HTML
const SOCIAL_LINK_PATTERNS = [
  {
    platform: 'instagram',
    patterns: [/https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+\/?/gi],
  },
  {
    platform: 'facebook',
    patterns: [/https?:\/\/(www\.)?(facebook|fb)\.com\/[a-zA-Z0-9.]+\/?/gi],
  },
  {
    platform: 'tiktok',
    patterns: [/https?:\/\/(www\.)?tiktok\.com\/@?[a-zA-Z0-9._]+\/?/gi],
  },
  {
    platform: 'linkedin',
    patterns: [
      /https?:\/\/(www\.)?linkedin\.com\/(company|in)\/[a-zA-Z0-9-]+\/?/gi,
    ],
  },
  {
    platform: 'x',
    patterns: [/https?:\/\/(www\.)?(twitter|x)\.com\/[a-zA-Z0-9_]+\/?/gi],
  },
  {
    platform: 'youtube',
    patterns: [
      /https?:\/\/(www\.)?youtube\.com\/(@[a-zA-Z0-9_-]+|channel\/[a-zA-Z0-9_-]+|c\/[a-zA-Z0-9_-]+|user\/[a-zA-Z0-9_-]+)\/?/gi,
    ],
  },
  {
    platform: 'pinterest',
    patterns: [/https?:\/\/(www\.)?pinterest\.com\/[a-zA-Z0-9_]+\/?/gi],
  },
  {
    platform: 'threads',
    patterns: [/https?:\/\/(www\.)?threads\.net\/@?[a-zA-Z0-9._]+\/?/gi],
  },
]

// Using LangGraph to chain the nodes together
export const socialMediaCollectorGraph = new StateGraph(
  SocialMediaCollectorState
)
  .addNode('scrapeWebsiteNode', scrapeWebsiteNode)
  .addNode('buildQueriesNode', buildQueriesNode)
  .addNode('searchNode', searchNode)
  .addNode('extractNode', extractNode)
  .addEdge('__start__', 'scrapeWebsiteNode')
  .addEdge('scrapeWebsiteNode', 'buildQueriesNode')
  .addEdge('buildQueriesNode', 'searchNode')
  .addEdge('searchNode', 'extractNode')
  .addEdge('extractNode', '__end__')

/**
 * Scrape the company website to find social media links directly
 * This is the most reliable source for official social profiles
 */
async function scrapeWebsiteNode(input: TSocialMediaCollectorState) {
  const { websiteUrl } = input.input

  if (!websiteUrl) {
    console.warn(
      '[SocialMediaCollector] No website URL provided, skipping website scrape'
    )
    return { ...input, websiteLinks: [] }
  }

  try {
    console.warn(
      `[SocialMediaCollector] Scraping website for social links: ${websiteUrl}`
    )

    // Fetch the main page and common pages where social links appear
    const pagesToScrape = [
      websiteUrl,
      `${websiteUrl.replace(/\/$/, '')}/contact`,
      `${websiteUrl.replace(/\/$/, '')}/about`,
      `${websiteUrl.replace(/\/$/, '')}/about-us`,
    ]

    const websiteLinks: Array<{ platform: string; url: string }> = []
    const seenUrls = new Set<string>()

    for (const pageUrl of pagesToScrape) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 10000)

        const response = await fetch(pageUrl, {
          headers: {
            'user-agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            accept: 'text/html',
          },
          signal: controller.signal,
        })

        clearTimeout(timeout)

        if (!response.ok) continue

        const html = await response.text()

        // Extract social links from HTML
        for (const { platform, patterns } of SOCIAL_LINK_PATTERNS) {
          for (const pattern of patterns) {
            const matches = html.match(pattern)
            if (matches) {
              for (const match of matches) {
                // Clean and normalize the URL
                const cleanUrl = match.replace(/['">\s]+$/, '').split('?')[0]

                // Skip if we've already seen this URL
                if (seenUrls.has(cleanUrl.toLowerCase())) continue
                seenUrls.add(cleanUrl.toLowerCase())

                // Validate URL format
                const platformPattern =
                  SOCIAL_URL_PATTERNS[
                    platform as keyof typeof SOCIAL_URL_PATTERNS
                  ]
                if (platformPattern && platformPattern.test(cleanUrl)) {
                  websiteLinks.push({ platform, url: cleanUrl })
                }
              }
            }
          }
        }
      } catch {
        // Ignore individual page errors
      }
    }

    console.warn(
      `[SocialMediaCollector] Found ${websiteLinks.length} social links on website`
    )
    return { ...input, websiteLinks }
  } catch (error) {
    console.error('[SocialMediaCollector] Website scraping failed:', error)
    return { ...input, websiteLinks: [] }
  }
}

/**
 * Build targeted search queries for each social platform
 */
async function buildQueriesNode(input: TSocialMediaCollectorState) {
  const { brandName, industry } = input.input
  const queries = buildQueries(brandName, industry)
  return { ...input, queries }
}

function buildQueries(brandName: string, industry: string) {
  if (!brandName) return []

  const cleanBrand = brandName.replace(/['"]/g, '')

  // Site-specific searches are much more accurate
  return [
    // Instagram - site-specific search
    `site:instagram.com "${cleanBrand}"`,
    `"${cleanBrand}" instagram official`,

    // Facebook - site-specific search
    `site:facebook.com "${cleanBrand}"`,

    // LinkedIn - site-specific search
    `site:linkedin.com/company "${cleanBrand}"`,

    // TikTok - site-specific search
    `site:tiktok.com "${cleanBrand}"`,

    // Twitter/X - site-specific search
    `site:twitter.com "${cleanBrand}"`,
    `site:x.com "${cleanBrand}"`,

    // YouTube - site-specific search
    `site:youtube.com "${cleanBrand}"`,

    // General search for social media presence
    `"${cleanBrand}" ${industry} official social media`,
  ]
}

async function searchNode(input: TSocialMediaCollectorState) {
  const { queries } = input

  console.warn(
    `[SocialMediaCollector] Running ${queries.length} search queries`
  )

  const results = await Promise.all(
    queries.map(async (query) => {
      try {
        const searchResults = await searchWeb(query, 5)
        return searchResults.map(
          (result: {
            title: string
            url: string
            snippet?: string
            content?: string
          }) => ({
            title: result.title,
            url: result.url,
            snippet: result.content || result.snippet || '',
          })
        )
      } catch (error) {
        console.error(
          `[SocialMediaCollector] Search failed for: ${query}`,
          error
        )
        return []
      }
    })
  )

  // Flatten and deduplicate by URL
  const allResults = results.flat()
  const uniqueResults = allResults.filter(
    (result, index, self) =>
      index === self.findIndex((r) => r.url === result.url)
  )

  console.warn(
    `[SocialMediaCollector] Found ${uniqueResults.length} unique search results`
  )
  return { ...input, sources: uniqueResults }
}

async function extractNode(input: TSocialMediaCollectorState) {
  const {
    input: { brandName, industry, region },
    sources,
    websiteLinks = [],
  } = input

  // Use Gemini 2.5 Pro for better reasoning
  const llm = new LLM(LLMModels.Gemini25Pro)
  const prompt = SOCIAL_MEDIA_COLLECTOR_PROMPT(
    brandName,
    industry,
    region || null,
    sources,
    websiteLinks
  )

  console.warn(
    `[SocialMediaCollector] Extracting social links with ${sources.length} search results and ${websiteLinks.length} website links`
  )

  try {
    const structured = await llm.queryStructured(prompt, SocialLinksSchema)

    // Post-process: Validate URLs and enhance with website links
    const enhanced = enhanceWithWebsiteLinks(structured, websiteLinks)

    return { ...input, data: enhanced }
  } catch (error) {
    console.error(
      '[SocialMediaCollector] Extraction failed with Pro model:',
      error
    )

    // Fallback to Flash model
    try {
      const fallbackLlm = new LLM(LLMModels.Gemini20Flash)
      const structured = await fallbackLlm.queryStructured(
        prompt,
        SocialLinksSchema
      )
      const enhanced = enhanceWithWebsiteLinks(structured, websiteLinks)
      return { ...input, data: enhanced }
    } catch (fallbackError) {
      console.error(
        '[SocialMediaCollector] Fallback extraction also failed:',
        fallbackError
      )
      throw fallbackError
    }
  }
}

/**
 * Enhance LLM results with links found directly on the website
 * Website links are more reliable, so they override search results
 */
function enhanceWithWebsiteLinks(
  data: Record<string, Record<string, unknown>>,
  websiteLinks: Array<{ platform: string; url: string }>
) {
  const platformMap: Record<string, string> = {
    instagram: 'instagram',
    facebook: 'facebook',
    tiktok: 'tiktok',
    linkedin: 'linkedin',
    x: 'x',
    twitter: 'x',
    youtube: 'youtube',
    pinterest: 'pinterest',
    threads: 'threads',
  }

  for (const link of websiteLinks) {
    const normalizedPlatform = platformMap[link.platform.toLowerCase()]
    if (normalizedPlatform && data[normalizedPlatform]) {
      // If the LLM didn't find this link or has low confidence, use the website link
      const current = data[normalizedPlatform]
      if (
        current.confidence === 'not_found' ||
        current.confidence === 'low' ||
        !current.url
      ) {
        data[normalizedPlatform] = {
          ...current,
          url: link.url,
          confidence: 'high',
          source: 'Company website',
          reasoning: "Found directly on the company's official website",
          verified: true,
        }
      }
    }
  }

  return data
}
