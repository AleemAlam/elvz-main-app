import { ApifyClient } from 'apify-client'

const client = new ApifyClient({ token: process.env.APIFY_TOKEN! })

export async function runActor<T>(
  actorId: string,
  runInput: Record<string, unknown>
): Promise<T[]> {
  const run = await client.actor(actorId).call(runInput)
  const ds = await client.dataset(run.defaultDatasetId).listItems()
  return ds.items as T[]
}
