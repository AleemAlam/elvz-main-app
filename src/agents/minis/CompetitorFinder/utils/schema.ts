import { z } from 'zod'

/**
 * Enhanced competitor schema with detailed analysis fields
 */
export const competitorFinderSchema = z.object({
  // Detailed competitor profiles
  competitors: z.array(
    z.object({
      // Basic info
      name: z.string().describe('Official company name'),
      websiteUrl: z.string().describe('Company website URL'),
      description: z
        .string()
        .describe('2-3 sentence description of what they do'),

      // Competitive positioning
      strengths: z
        .string()
        .describe('3-5 key strengths separated by semicolons'),
      weaknesses: z
        .string()
        .describe('2-3 key weaknesses separated by semicolons'),
      uniqueSellingPoints: z
        .string()
        .describe('What makes them stand out from other competitors'),

      // Market & pricing
      pricingStrategy: z.enum(['premium', 'mid-market', 'budget', 'freemium']),
      pricingDetails: z
        .string()
        .describe('Specific pricing info if available, otherwise estimate'),
      targetCustomer: z.string().describe('Primary target customer segment'),
      marketPosition: z.enum(['leader', 'challenger', 'niche', 'emerging']),
      estimatedMarketShare: z
        .string()
        .describe("Estimated market share percentage or 'unknown'"),

      // Products & services
      coreProducts: z.string().describe('Main products or services offered'),
      keyFeatures: z
        .string()
        .describe('Notable features that customers care about'),
      technologyStack: z
        .string()
        .describe("Known technologies used or 'unknown'"),

      // Competitive threat
      threatLevel: z.enum(['low', 'medium', 'high']),
      threatReasoning: z
        .string()
        .describe('Why this threat level was assigned'),

      // Online presence
      socialMediaPresence: z
        .string()
        .describe('Notable social media strength or activity'),
      contentStrategy: z
        .string()
        .describe('How they approach content marketing'),
    })
  ),

  // Market analysis
  marketOverview: z
    .string()
    .describe('3-5 sentence overview of the competitive landscape'),
  marketSize: z.string().describe('Estimated market size and growth rate'),
  marketConcentration: z.enum([
    'fragmented',
    'moderately-concentrated',
    'consolidated',
    'oligopoly',
  ]),
  competitionType: z.string().describe('Primary factors companies compete on'),
  entryBarriers: z.string().describe('Key barriers to entering this market'),
  industryTrends: z
    .string()
    .describe('3-5 current trends affecting the industry'),

  // SWOT for the target company
  swotAnalysis: z.object({
    strengths: z.string().describe('Potential strengths vs competitors'),
    weaknesses: z.string().describe('Potential weaknesses vs competitors'),
    opportunities: z.string().describe('Market opportunities to exploit'),
    threats: z.string().describe('Competitive threats to address'),
  }),

  // Strategic recommendations
  positioning: z.string().describe('Recommended market positioning strategy'),
  differentiationOpportunities: z
    .string()
    .describe('3-5 ways to differentiate from competitors'),
  competitiveAdvantages: z
    .string()
    .describe('Sustainable competitive advantages to build'),
  competitorResponses: z
    .string()
    .describe('How competitors might respond to market entry'),
  strategicRecommendations: z
    .string()
    .describe('3-5 actionable strategic recommendations'),
})
