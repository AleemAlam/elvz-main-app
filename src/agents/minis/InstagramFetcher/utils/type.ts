import { z } from 'zod'
import { ProfileSchema } from './schema'
import { InstagramFetcherState } from './state'
import type { TInstagramFetcherInput, TProfileData } from './state'

// Re-export types from state
export type { TInstagramFetcherInput, TProfileData }

// State type from Annotation
export type TInstagramFetcherState = typeof InstagramFetcherState.State

// Profile data type from schema
export type TInstagramProfileData = z.infer<typeof ProfileSchema>
