import { TBrandData, TBrandInput } from './utils/type'
import { dataCollectorGraph } from './nodes'

export async function dataCollector(
  input: TBrandInput
): Promise<TBrandData | undefined> {
  const graph = dataCollectorGraph.compile()
  const result = await graph.invoke({
    input,
    queries: [],
    sources: [],
    data: undefined,
    done: false,
    attempts: 0,
  })
  return result.data
}
