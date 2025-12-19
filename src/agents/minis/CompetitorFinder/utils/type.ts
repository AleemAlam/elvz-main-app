import { z } from 'zod'
import { competitorFinderSchema } from './schema'
import { CompetitorFinderState } from './state'
import type { TCompetitorFinderInput, SourceItem, TAnalysis } from './state'

// Re-export types from state
export type { TCompetitorFinderInput, SourceItem, TAnalysis }

// State type from Annotation
export type TCompetitorFinderState = typeof CompetitorFinderState.State

// Analysis type from schema
export type TCompetitorAnalysis = z.infer<typeof competitorFinderSchema>
