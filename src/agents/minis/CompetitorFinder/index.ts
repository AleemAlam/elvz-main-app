import { TCompetitorAnalysis, TCompetitorFinderInput } from './utils/type'
import { competitorFinderGraph } from './nodes'

export async function competitorFinder(
  input: TCompetitorFinderInput
): Promise<TCompetitorAnalysis | null> {
  try {
    const graph = competitorFinderGraph.compile()
    const result = await graph.invoke({
      input,
      queries: [],
      sources: [],
      analysis: undefined,
      done: false,
      attempts: 0,
    })
    return result.analysis as TCompetitorAnalysis
  } catch (error) {
    console.error('[CompetitorFinder] Error:', error)
    return null
  }
}
