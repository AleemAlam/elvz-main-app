import { TInstagramProfileData, TInstagramFetcherInput } from './utils/type'
import { instagramFetcherGraph } from './nodes'

export async function instagramFetcher(
  input: TInstagramFetcherInput
): Promise<TInstagramProfileData | null> {
  const graph = instagramFetcherGraph.compile()
  const result = await graph.invoke({
    input,
    data: null,
    done: false,
    attempts: 0,
  })
  return result.data
}
