import { StateGraph } from '@langchain/langgraph'
import { searchWeb } from '@/agents/tools/tavily'
import { LLM } from '@/agents/tools/llm'
import { LLMModels } from '@/types'
import { TCompetitorFinderState } from '../utils/type'
import { CompetitorFinderState } from '../utils/state'
import { competitorFinderSchema } from '../utils/schema'
import { COMPETITOR_FINDER_PROMPT } from '../utils/prompt'

export const competitorFinderGraph = new StateGraph(CompetitorFinderState)
  .addNode('buildQueriesNode', buildQueriesNode)
  .addNode('searchNode', searchNode)
  .addNode('analyzeNode', analyzeNode)
  .addEdge('__start__', 'buildQueriesNode')
  .addEdge('buildQueriesNode', 'searchNode')
  .addEdge('searchNode', 'analyzeNode')
  .addEdge('analyzeNode', '__end__')

/**
 * Build intelligent search queries for competitor discovery
 */
async function buildQueriesNode(input: TCompetitorFinderState) {
  const { brandName, industry, region = '' } = input.input
  console.warn(
    `[CompetitorFinder] Building queries for: ${brandName} in ${industry}`
  )

  const queries = buildQueries(brandName, industry, region)
  return { ...input, queries }
}

/**
 * Generate diverse search queries for comprehensive competitor coverage
 * Optimized for finding specific competitors in niche industries
 */
function buildQueries(
  brandName: string,
  industry: string,
  region: string | null
): string[] {
  if (!brandName) return []

  const cleanBrand = brandName.replace(/['"]/g, '')
  const regionSuffix = region ? ` ${region}` : ''

  // Multi-strategy query approach - prioritized for competitor discovery
  return [
    // HIGHEST PRIORITY: Direct competitor/alternative queries
    `${cleanBrand} alternatives`,
    `${cleanBrand} vs`,
    `${cleanBrand} competitors`,
    `alternatives to ${cleanBrand}`,
    `sites like ${cleanBrand}`,
    `${cleanBrand} alternative tools`,

    // Direct comparison queries (these often list competitors)
    `${cleanBrand} comparison`,
    `"${cleanBrand}" vs "${industry}"`,
    `best ${cleanBrand} alternatives 2024`,

    // Industry-specific queries
    `${industry} platforms like ${cleanBrand}`,
    `top ${industry} platforms${regionSuffix}`,
    `best ${industry} tools 2024`,
    `${industry} projects list`,

    // Review/comparison sites
    `${cleanBrand} review comparison`,
    `${industry} comparison chart`,
  ]
}

/**
 * Execute parallel searches and aggregate results
 */
async function searchNode(input: TCompetitorFinderState) {
  const { queries } = input

  console.warn(`[CompetitorFinder] Running ${queries.length} search queries`)

  // Execute searches in parallel with rate limiting
  const searchResults = await Promise.all(
    queries.map(async (query: string, index: number) => {
      try {
        // Slight delay to avoid rate limits
        if (index > 0) {
          await new Promise((resolve) => setTimeout(resolve, 200))
        }
        const results = await searchWeb(query, 10)
        return results.map(
          (result: {
            title: string
            url: string
            snippet?: string
            content?: string
          }) => ({
            title: result.title,
            url: result.url,
            snippet: result.content || result.snippet || '',
            query, // Track which query found this result
          })
        )
      } catch (error) {
        console.error(`[CompetitorFinder] Search failed for: ${query}`, error)
        return []
      }
    })
  )

  // Flatten and process results
  const allResults = searchResults.flat()

  // Deduplicate by URL
  const uniqueResults = allResults.filter(
    (result, index, self) =>
      index === self.findIndex((r) => r.url === result.url)
  )

  // Filter out unwanted URLs
  const filteredResults = uniqueResults.filter((result) =>
    isRelevantUrl(result.url)
  )

  // Sort by relevance (results mentioning competitors/comparison first)
  const sortedResults = filteredResults.sort((a, b) => {
    const aScore = getRelevanceScore(a.title, a.snippet || '')
    const bScore = getRelevanceScore(b.title, b.snippet || '')
    return bScore - aScore
  })

  console.warn(
    `[CompetitorFinder] Found ${sortedResults.length} relevant sources (from ${allResults.length} total)`
  )

  return { ...input, sources: sortedResults }
}

/**
 * Check if URL is relevant for competitor analysis
 */
function isRelevantUrl(url: string): boolean {
  const lowerUrl = url.toLowerCase()

  // Exclude social media
  const socialMediaPatterns = [
    'instagram.com',
    'facebook.com',
    'fb.com',
    'twitter.com',
    'x.com/',
    'linkedin.com/posts',
    'linkedin.com/feed',
    'tiktok.com',
    'youtube.com/watch',
    'pinterest.com',
    'threads.net',
    'reddit.com/r/',
  ]

  // Exclude irrelevant sites
  const irrelevantPatterns = [
    'wikipedia.org',
    'amazon.com/s',
    'amazon.com/dp',
    'google.com/search',
    'bing.com/search',
    'yahoo.com/search',
    'indeed.com',
    'glassdoor.com',
    'crunchbase.com/person',
  ]

  const allExcluded = [...socialMediaPatterns, ...irrelevantPatterns]
  return !allExcluded.some((pattern) => lowerUrl.includes(pattern))
}

/**
 * Score result relevance based on title and snippet content
 */
function getRelevanceScore(title: string, snippet: string): number {
  const text = (title + ' ' + snippet).toLowerCase()
  let score = 0

  // High-value keywords
  const highValueKeywords = [
    'competitor',
    'alternative',
    'comparison',
    'vs',
    'versus',
    'compare',
    'top',
    'best',
    'leading',
    'market leader',
  ]

  // Medium-value keywords
  const mediumValueKeywords = [
    'company',
    'platform',
    'solution',
    'provider',
    'service',
    'review',
    'analysis',
  ]

  highValueKeywords.forEach((kw) => {
    if (text.includes(kw)) score += 10
  })

  mediumValueKeywords.forEach((kw) => {
    if (text.includes(kw)) score += 5
  })

  return score
}

/**
 * Analyze sources and generate comprehensive competitor report
 */
async function analyzeNode(input: TCompetitorFinderState) {
  const {
    input: { brandName, description, industry, region = '' },
    sources,
  } = input

  if (sources.length === 0) {
    console.warn(
      '[CompetitorFinder] No sources found, returning empty analysis'
    )
    return {
      ...input,
      analysis: getEmptyAnalysis(
        'No sources found - try different search terms'
      ),
    }
  }

  console.warn(
    `[CompetitorFinder] Analyzing ${sources.length} sources for competitors`
  )

  const prompt = COMPETITOR_FINDER_PROMPT(
    brandName,
    description,
    industry,
    region,
    sources
  )

  // Try with primary model (Gemini 2.5 Pro for better reasoning)
  try {
    const llm = new LLM(LLMModels.Gemini25Pro)
    const analysis = await llm.queryStructured(prompt, competitorFinderSchema)
    console.warn(
      `[CompetitorFinder] Success with Gemini 2.5 Pro: ${analysis.competitors?.length || 0} competitors`
    )
    return { ...input, analysis }
  } catch (error) {
    console.error('[CompetitorFinder] Gemini 2.5 Pro failed:', error)
  }

  // Fallback to Gemini 2.5 Flash
  try {
    const fallbackLlm = new LLM(LLMModels.Gemini)
    const analysis = await fallbackLlm.queryStructured(
      prompt,
      competitorFinderSchema
    )
    console.warn(
      `[CompetitorFinder] Success with Gemini 2.5 Flash: ${analysis.competitors?.length || 0} competitors`
    )
    return { ...input, analysis }
  } catch (error) {
    console.error('[CompetitorFinder] Gemini 2.5 Flash failed:', error)
  }

  // Second fallback to Gemini 2.0 Flash
  try {
    const flashLlm = new LLM(LLMModels.Gemini20Flash)
    const analysis = await flashLlm.queryStructured(
      prompt,
      competitorFinderSchema
    )
    console.warn(
      `[CompetitorFinder] Success with Gemini 2.0 Flash: ${analysis.competitors?.length || 0} competitors`
    )
    return { ...input, analysis }
  } catch (error) {
    console.error('[CompetitorFinder] Gemini 2.0 Flash also failed:', error)
  }

  // Final fallback: return empty but valid structure
  console.warn('[CompetitorFinder] All models failed, returning empty analysis')
  return {
    ...input,
    analysis: getEmptyAnalysis('Analysis failed - please try again'),
  }
}

/**
 * Generate empty but valid analysis structure
 */
function getEmptyAnalysis(message: string) {
  return {
    competitors: [],
    marketOverview: message,
    marketSize: 'unknown',
    marketConcentration: 'fragmented' as const,
    competitionType: 'unknown',
    entryBarriers: 'unknown',
    industryTrends: 'unknown',
    swotAnalysis: {
      strengths: '',
      weaknesses: '',
      opportunities: '',
      threats: '',
    },
    positioning: '',
    differentiationOpportunities: '',
    competitiveAdvantages: '',
    competitorResponses: '',
    strategicRecommendations: '',
  }
}
