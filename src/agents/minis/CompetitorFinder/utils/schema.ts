import { z } from 'zod'

/**
 * Simplified competitor schema to avoid Gemini constraints
 */
export const competitorFinderSchema = z.object({
  // Competitors - simplified
  competitors: z.array(
    z.object({
      name: z.string(),
      websiteUrl: z.string(),
      description: z.string(),
      strengths: z.string(),
      weaknesses: z.string(),
      pricingStrategy: z.string(),
      marketPosition: z.string(),
      threatLevel: z.enum(['low', 'medium', 'high']),
    })
  ),

  // Market analysis - flat strings
  marketOverview: z.string(),
  marketConcentration: z.string(),
  competitionType: z.string(),

  // Strategic insights - flat strings
  opportunities: z.string(),
  threats: z.string(),
  positioning: z.string(),
  competitorResponses: z.string(),
})
