import { StateGraph } from '@langchain/langgraph'
import { LLMModels } from '@/types'
import { searchWeb } from '@/agents/tools/tavily'
import { scrapeWebsitePages } from '@/agents/tools/http'
import { LLM } from '@/agents/tools/llm'
import { BrandDataSchema } from '../utils/schema'
import { BRAND_DATA_COLLECTOR_PROMPT } from '../utils/prompt'
import { TBrandState } from '../utils/type'
import { BrandState } from '../utils/state'

// use LangGraph to chain the nodes together
export const dataCollectorGraph = new StateGraph(BrandState)
  .addNode('seedQueriesNode', seedQueriesNode)
  .addNode('scrapeWebsiteNode', scrapeWebsiteNode)
  .addNode('searchNode', searchNode)
  .addNode('extractNode', extractNode)
  .addEdge('__start__', 'seedQueriesNode')
  .addEdge('seedQueriesNode', 'scrapeWebsiteNode')
  .addEdge('scrapeWebsiteNode', 'searchNode')
  .addEdge('searchNode', 'extractNode')
  .addEdge('extractNode', '__end__')

async function seedQueriesNode(input: TBrandState) {
  const { brandName, industry, region = '' } = input.input
  const queries = buildQueries(brandName, industry, region)
  return { ...input, queries }
}

/**
 * Scrape the company website directly for detailed information
 */
async function scrapeWebsiteNode(input: TBrandState) {
  const { websiteUrl } = input.input

  if (!websiteUrl) {
    return input
  }

  try {
    console.warn(`[DataCollector] Scraping website: ${websiteUrl}`)
    const scrapedPages = await scrapeWebsitePages(websiteUrl)

    // Convert scraped pages to source format
    const websiteSources = scrapedPages.map((page) => ({
      title: page.title || 'Website Page',
      url: page.url,
      snippet: page.content,
    }))

    console.warn(
      `[DataCollector] Scraped ${websiteSources.length} pages from website`
    )
    return { ...input, sources: websiteSources }
  } catch (error) {
    console.error('[DataCollector] Website scraping failed:', error)
    return input
  }
}

/**
 * Build search queries targeting the 4 main data sections:
 * 1. Company Overview - Key Information
 * 2. Brand Document - Mission, Vision, Values
 * 3. Services Document - Products, Pricing, Features
 * 4. Market Analysis - Market size, trends, opportunities
 */
function buildQueries(
  brandName: string,
  industry: string,
  region: string | null
) {
  if (!brandName) return []

  const regionSuffix = region ? ` ${region}` : ''
  const industrySuffix = industry ? ` ${industry}` : ''

  return [
    // Section 1: Company Overview - direct site searches
    `site:linkedin.com "${brandName}" company about`,
    `"${brandName}" company overview founded headquarters${industrySuffix}`,
    `"${brandName}" about us our story mission${industrySuffix}`,

    // Section 2: Brand Document
    `"${brandName}" mission statement vision values${industrySuffix}`,
    `"${brandName}" brand story core values promise`,

    // Section 3: Services Document
    `"${brandName}" products services pricing features${industrySuffix}`,
    `"${brandName}" what we offer solutions benefits`,

    // Section 4: Market Analysis
    `${industry} market size trends 2024${regionSuffix}`,
    `${industry} industry analysis opportunities growth${regionSuffix}`,
  ]
}

async function searchNode(input: TBrandState) {
  const { queries, sources: existingSources = [] } = input

  const searchResults = await Promise.all(
    queries.map(async (query) => {
      try {
        const results = await searchWeb(query, 5)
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
        console.error(
          `[DataCollector] Search failed for query: ${query}`,
          error
        )
        return []
      }
    })
  )

  // Combine website scrape results with search results
  // Website scrape results have priority (come first)
  const allSources = [...existingSources, ...searchResults.flat()]

  // Deduplicate by URL
  const uniqueSources = allSources.filter(
    (source, index, self) =>
      index === self.findIndex((s) => s.url === source.url)
  )

  console.warn(`[DataCollector] Total sources: ${uniqueSources.length}`)
  return { ...input, sources: uniqueSources }
}

async function extractNode(input: TBrandState) {
  const {
    input: { brandName, industry, region = '' },
    sources,
  } = input

  // Use Gemini 2.5 Pro for better reasoning and extraction
  const llm = new LLM(LLMModels.Gemini25Pro)
  const prompt = BRAND_DATA_COLLECTOR_PROMPT(
    brandName,
    industry,
    region,
    sources
  )

  console.warn(`[DataCollector] Extracting data with ${sources.length} sources`)

  try {
    const structured = await llm.queryStructured(prompt, BrandDataSchema)
    return { ...input, data: structured }
  } catch (error) {
    console.error('[DataCollector] Extraction failed:', error)
    // Try with flash model as fallback
    const fallbackLlm = new LLM(LLMModels.Gemini20Flash)
    const structured = await fallbackLlm.queryStructured(
      prompt,
      BrandDataSchema
    )
    return { ...input, data: structured }
  }
}
