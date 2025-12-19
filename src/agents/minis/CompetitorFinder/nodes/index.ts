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

async function buildQueriesNode(input: TCompetitorFinderState) {
  const { brandName, industry, region = '' } = input.input
  console.warn(
    `[CompetitorFinder] Building queries for: ${brandName} in ${industry}`
  )

  const queries = buildQueries(brandName, industry, region)
  return { ...input, queries }
}

function buildQueries(
  brandName: string,
  industry: string,
  region: string | null
) {
  if (!brandName) return []

  const regionSuffix = region ? ` ${region}` : ''

  // Multiple query strategies for better coverage
  return [
    `"${brandName}" competitors ${industry}`,
    `"${brandName}" alternatives`,
    `best ${industry} companies${regionSuffix}`,
    `top ${industry} brands${regionSuffix}`,
    `${industry} market leaders companies`,
    `${brandName} vs competitors comparison`,
  ]
}

async function searchNode(input: TCompetitorFinderState) {
  const { queries } = input

  console.warn(`[CompetitorFinder] Running ${queries.length} search queries`)

  const searchResults = await Promise.all(
    queries.map(async (query: string) => {
      try {
        const results = await searchWeb(query, 8)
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
          })
        )
      } catch (error) {
        console.error(`[CompetitorFinder] Search failed for: ${query}`, error)
        return []
      }
    })
  )

  // Flatten and deduplicate
  const allResults = searchResults.flat()
  const uniqueResults = allResults.filter(
    (result, index, self) =>
      index === self.findIndex((r) => r.url === result.url)
  )

  // Filter out social media and irrelevant URLs
  const filteredResults = uniqueResults.filter((result) => {
    const url = result.url.toLowerCase()
    const isSocialMedia =
      url.includes('instagram.com') ||
      url.includes('facebook.com') ||
      url.includes('twitter.com') ||
      url.includes('x.com/') ||
      url.includes('linkedin.com') ||
      url.includes('tiktok.com') ||
      url.includes('youtube.com') ||
      url.includes('pinterest.com') ||
      url.includes('threads.net')

    const isIrrelevant =
      url.includes('wikipedia.org') ||
      url.includes('amazon.com/s') ||
      url.includes('google.com')

    return !isSocialMedia && !isIrrelevant
  })

  console.warn(
    `[CompetitorFinder] Found ${filteredResults.length} relevant sources`
  )
  return { ...input, sources: filteredResults }
}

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
      analysis: {
        competitors: [],
        marketOverview: 'Unable to analyze - no sources found',
        marketConcentration: 'unknown',
        competitionType: 'unknown',
        opportunities: '',
        threats: '',
        positioning: '',
        competitorResponses: '',
      },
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

  // Try Gemini 2.5 Flash first (more stable than Pro)
  try {
    const llm = new LLM(LLMModels.Gemini)
    const analysis = await llm.queryStructured(prompt, competitorFinderSchema)
    console.warn(
      `[CompetitorFinder] Success with Gemini 2.5 Flash: ${analysis.competitors?.length || 0} competitors`
    )
    return { ...input, analysis }
  } catch (error) {
    console.error('[CompetitorFinder] Gemini 2.5 Flash failed:', error)
  }

  // Fallback to Gemini 2.0 Flash
  try {
    const fallbackLlm = new LLM(LLMModels.Gemini20Flash)
    const analysis = await fallbackLlm.queryStructured(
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
    analysis: {
      competitors: [],
      marketOverview: 'Analysis failed - please try again',
      marketConcentration: 'unknown',
      competitionType: 'unknown',
      opportunities: '',
      threats: '',
      positioning: '',
      competitorResponses: '',
    },
  }
}
