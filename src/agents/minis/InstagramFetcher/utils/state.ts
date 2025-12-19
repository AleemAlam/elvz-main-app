import { Annotation } from '@langchain/langgraph'
import { z } from 'zod'
import { ProfileSchema } from './schema'

// Input type
export const InstagramFetcherInput = z.object({
  url: z.string(),
})

export type TInstagramFetcherInput = z.infer<typeof InstagramFetcherInput>

// Profile data type from schema
export type TProfileData = z.infer<typeof ProfileSchema>

// LangGraph State using Annotation
export const InstagramFetcherState = Annotation.Root({
  input: Annotation<TInstagramFetcherInput>,
  data: Annotation<TProfileData | null>,
  done: Annotation<boolean>,
  attempts: Annotation<number>,
})
