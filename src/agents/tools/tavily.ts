import { TavilySearch } from '@langchain/tavily'

type TavilyResult = {
  title: string
  url: string
  content?: string
  snippet?: string
}

export async function searchWeb(
  query: string,
  maxResults = 10
): Promise<TavilyResult[]> {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error('TAVILY_API_KEY is not set')
  }
  const tool = new TavilySearch({
    tavilyApiKey: process.env.TAVILY_API_KEY,
    maxResults,
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (tool as any).invoke({ query })
  return (result.results || result) as TavilyResult[]
}
