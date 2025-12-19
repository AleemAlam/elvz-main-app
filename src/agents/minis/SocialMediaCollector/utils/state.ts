import { Annotation } from '@langchain/langgraph'
import { z } from 'zod'
import { SocialLinksSchema } from './schema'

// Input type
export const SocialMediaCollectorInput = z.object({
  brandName: z.string(),
  industry: z.string(),
  region: z.string().optional(),
  websiteUrl: z.string().optional(),
})

export type TSocialMediaCollectorInput = z.infer<
  typeof SocialMediaCollectorInput
>

// Source item type
export type SourceItem = {
  title: string
  url: string
  snippet?: string
}

// Website link type
export type WebsiteLink = {
  platform: string
  url: string
}

// Social links data type from schema
export type TSocialLinksData = z.infer<typeof SocialLinksSchema>

// LangGraph State using Annotation
export const SocialMediaCollectorState = Annotation.Root({
  input: Annotation<TSocialMediaCollectorInput>,
  queries: Annotation<string[]>,
  sources: Annotation<SourceItem[]>,
  websiteLinks: Annotation<WebsiteLink[]>,
  data: Annotation<TSocialLinksData | undefined>,
  done: Annotation<boolean>,
  attempts: Annotation<number>,
})
