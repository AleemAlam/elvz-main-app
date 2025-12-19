import { Annotation } from '@langchain/langgraph'
import { z } from 'zod'
import { competitorFinderSchema } from './schema'

// Input type
export const CompetitorFinderInput = z.object({
  brandName: z.string(),
  description: z.string(),
  industry: z.string(),
  region: z.string().optional(),
})

export type TCompetitorFinderInput = z.infer<typeof CompetitorFinderInput>

// Source item type
export type SourceItem = {
  title: string
  url: string
  snippet?: string
}

// Analysis type from schema
export type TAnalysis = z.infer<typeof competitorFinderSchema>

// LangGraph State using Annotation
export const CompetitorFinderState = Annotation.Root({
  input: Annotation<TCompetitorFinderInput>,
  queries: Annotation<string[]>,
  sources: Annotation<SourceItem[]>,
  analysis: Annotation<TAnalysis | undefined>,
  done: Annotation<boolean>,
  attempts: Annotation<number>,
})
