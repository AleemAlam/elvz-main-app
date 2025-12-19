'use client'

import { useMutation } from '@tanstack/react-query'
import type {
  CompanyDetails,
  CollectProfileResponse,
  CompetitorAnalysisData,
  SaveProfilePayload,
  SaveProfileResponse,
} from '@/types'

/**
 * Collect profile data from company website
 * Calls DataCollector + SocialMediaCollector agents
 */
export function useCollectProfile() {
  return useMutation({
    mutationFn: async (
      details: CompanyDetails
    ): Promise<CollectProfileResponse> => {
      const response = await fetch('/api/v1/profile/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to collect profile data')
      }

      return response.json()
    },
  })
}

/**
 * Find competitors using AI
 * Calls CompetitorFinder agent
 */
export function useFindCompetitors() {
  return useMutation({
    mutationFn: async (params: {
      companyName: string
      companyDescription: string
      companyIndustry: string
      companyRegion?: string
    }): Promise<CompetitorAnalysisData> => {
      const response = await fetch('/api/v1/profile/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to find competitors')
      }

      return response.json()
    },
  })
}

/**
 * Save complete profile to database
 * Creates company, documents, competitors
 */
export function useSaveProfile() {
  return useMutation({
    mutationFn: async (
      payload: SaveProfilePayload
    ): Promise<SaveProfileResponse> => {
      const response = await fetch('/api/v1/profile/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to save profile')
      }

      return response.json()
    },
  })
}
