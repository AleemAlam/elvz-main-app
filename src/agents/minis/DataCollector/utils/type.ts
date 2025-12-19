import { z } from 'zod'
import { BrandState } from './state'
import { BrandDataSchema } from './schema'
import type { TBrandInput, SourceItem, TBrandData } from './state'

// Re-export types from state
export type { TBrandInput, SourceItem }

// State type from Annotation
export type TBrandState = typeof BrandState.State

// Brand data type from schema
export type TBrandDataSchema = z.infer<typeof BrandDataSchema>
export type { TBrandData }
