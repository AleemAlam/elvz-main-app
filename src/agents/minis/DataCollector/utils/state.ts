import { Annotation } from '@langchain/langgraph'
import { z } from 'zod'
import { BrandDataSchema } from './schema'

// Input type
export const BrandInput = z.object({
  brandName: z.string(),
  industry: z.string(),
  region: z.string().optional(),
  websiteUrl: z.string().optional(),
})

export type TBrandInput = z.infer<typeof BrandInput>

// Source item type
export type SourceItem = {
  title: string
  url: string
  snippet?: string
}

// Brand data type from schema
export type TBrandData = z.infer<typeof BrandDataSchema>

// LangGraph State using Annotation
export const BrandState = Annotation.Root({
  input: Annotation<TBrandInput>,
  queries: Annotation<string[]>,
  sources: Annotation<SourceItem[]>,
  data: Annotation<TBrandData | undefined>,
  done: Annotation<boolean>,
  attempts: Annotation<number>,
})
