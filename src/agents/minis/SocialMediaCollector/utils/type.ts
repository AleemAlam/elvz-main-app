import { z } from 'zod'
import { SocialMediaCollectorState } from './state'
import { SocialLinksSchema } from './schema'
import type {
  TSocialMediaCollectorInput,
  SourceItem,
  WebsiteLink,
  TSocialLinksData,
} from './state'

// Re-export types from state
export type {
  TSocialMediaCollectorInput,
  SourceItem,
  WebsiteLink,
  TSocialLinksData,
}

// State type from Annotation
export type TSocialMediaCollectorState = typeof SocialMediaCollectorState.State

// Social links type from schema
export type TSocialLinks = z.infer<typeof SocialLinksSchema>
