import { TSocialLinks, TSocialMediaCollectorInput } from './utils/type'
import { socialMediaCollectorGraph } from './nodes'

export async function socialMediaCollector(
  input: TSocialMediaCollectorInput
): Promise<TSocialLinks | undefined> {
  const graph = socialMediaCollectorGraph.compile()
  const result = await graph.invoke({
    input,
    queries: [],
    sources: [],
    websiteLinks: [],
    data: undefined,
    done: false,
    attempts: 0,
  })
  return result.data
}
