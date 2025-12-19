import { z } from 'zod'

const ConfidenceLevel = z.enum(['high', 'medium', 'low', 'not_found'])

/**
 * DataPoint with anti-hallucination safeguards:
 * - value: nullable to prevent forced hallucination
 * - confidence: explicit level indicating data reliability
 * - source: required URL/reference where data was found
 * - verified: flag indicating if data was directly verified from source
 */
const DataPoint = z.object({
  value: z.string().nullable().describe('Extracted value or null if not found'),
  confidence: ConfidenceLevel.describe(
    'high: directly stated, medium: inferred from context, low: uncertain, not_found: no data available'
  ),
  source: z
    .string()
    .nullable()
    .describe('URL or reference where this data was found, null if not_found'),
  verified: z
    .boolean()
    .default(false)
    .describe(
      'True only if value was directly quoted or clearly stated in source'
    ),
})

export const BrandDataSchema = z.object({
  // Section 1: Company Overview - Key Information
  companyOverview: z.object({
    companyName: DataPoint.describe('Official company name'),
    industry: DataPoint.describe('Primary industry or business sector'),
    founded: DataPoint.describe('Year founded or establishment date'),
    location: DataPoint.describe('Headquarters or primary location'),
    mission: DataPoint.describe('Company mission statement'),
    targetAudience: DataPoint.describe(
      'Primary target audience or customer segments'
    ),
    keyDifferentiators: DataPoint.describe(
      'What makes this company unique from competitors'
    ),
  }),

  // Section 2: Brand Document
  brandDocument: z.object({
    missionStatement: DataPoint.describe('Official mission statement'),
    visionStatement: DataPoint.describe(
      'Official vision statement for the future'
    ),
    coreValues: DataPoint.describe("Company's core values and principles"),
    brandPromise: DataPoint.describe('The promise or commitment to customers'),
    brandPersonality: DataPoint.describe(
      'Brand tone, voice, and personality traits'
    ),
    targetAudience: DataPoint.describe(
      'Detailed target audience description for brand'
    ),
  }),

  // Section 3: Services Document
  servicesDocument: z.object({
    coreServicesOverview: DataPoint.describe(
      'Overview of main services or products offered'
    ),
    keyFeaturesAndBenefits: DataPoint.describe(
      'Key features and benefits of offerings'
    ),
    pricingStructure: DataPoint.describe(
      'Pricing model and price points if available'
    ),
    servicePackages: DataPoint.describe('Available service tiers or packages'),
    uniqueValuePropositions: DataPoint.describe(
      'Unique selling points and value propositions'
    ),
    implementationProcess: DataPoint.describe(
      'How services are delivered or implemented'
    ),
  }),

  // Section 4: Market Analysis
  marketAnalysis: z.object({
    marketSizeAndGrowth: DataPoint.describe('Market size and growth potential'),
    industryTrends: DataPoint.describe('Current industry trends and dynamics'),
    targetMarketSegments: DataPoint.describe(
      'Specific market segments being targeted'
    ),
    marketOpportunities: DataPoint.describe(
      'Growth opportunities in the market'
    ),
    barriersToEntry: DataPoint.describe('Barriers to entry in this market'),
    regulatoryEnvironment: DataPoint.describe(
      'Relevant regulations and compliance requirements'
    ),
  }),
})
