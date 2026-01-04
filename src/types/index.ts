/**
 * Shared TypeScript types for the application
 */

/**
 * Standard API error structure
 * All API errors should follow this format
 */
export type ApiError = {
  code: string
  message: string
  details?: Record<string, unknown>
}

/**
 * Generic API response wrapper
 */
export type ApiResponse<T> = {
  success: boolean
  data?: T
  error?: ApiError
}

/**
 * Pagination metadata for list responses
 */
export type PaginationMeta = {
  page: number
  pageSize: number
  totalPages: number
  totalItems: number
}

/**
 * Paginated response wrapper
 */
export type PaginatedResponse<T> = {
  items: T[]
  pagination: PaginationMeta
}

/**
 * Enum of available LLM models
 */
export enum LLMModels {
  GPT4o = 'gpt-4o',
  GPT4oMini = 'gpt-4o-mini',
  GPT4 = 'gpt-4',
  GPT4Turbo = 'gpt-4-turbo',
  GPT4TurboPreview = 'gpt-4-turbo-preview',
  GPT4TurboPreview20240718 = 'gpt-4-turbo-preview-2024-07-18',
  Gemini20Flash = 'gemini-2.0-flash',
  Gemini = 'gemini-2.5-flash',
  Gemini25Pro = 'gemini-2.5-pro',
  Gemini25ProVision = 'gemini-2.5-pro-vision',
  Gemini25ProVisionPreview = 'gemini-2.5-pro-vision-preview',
  Gemini25ProVisionPreview20240718 = 'gemini-2.5-pro-vision-preview-2024-07-18',
}

// ============================================================================
// Create Profile Flow Types
// ============================================================================

/**
 * Step 1: Company details form data
 */
export type CompanyDetails = {
  companyName: string
  companyWebsite: string
  companyIndustry: string
  companyRegion?: string
}

/**
 * Data point with confidence and source tracking
 */
export type DataPoint = {
  value: string | null
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null
  verified: boolean
}

/**
 * Brand data collected by DataCollector agent
 */
export type TBrandData = {
  companyOverview: {
    companyName: DataPoint
    industry: DataPoint
    founded: DataPoint
    location: DataPoint
    mission: DataPoint
    targetAudience: DataPoint
    keyDifferentiators: DataPoint
  }
  brandDocument: {
    missionStatement: DataPoint
    visionStatement: DataPoint
    coreValues: DataPoint
    brandPromise: DataPoint
    brandPersonality: DataPoint
    targetAudience: DataPoint
  }
  servicesDocument: {
    coreServicesOverview: DataPoint
    keyFeaturesAndBenefits: DataPoint
    pricingStructure: DataPoint
    servicePackages: DataPoint
    uniqueValuePropositions: DataPoint
    implementationProcess: DataPoint
  }
  marketAnalysis: {
    marketSizeAndGrowth: DataPoint
    industryTrends: DataPoint
    targetMarketSegments: DataPoint
    marketOpportunities: DataPoint
    barriersToEntry: DataPoint
    regulatoryEnvironment: DataPoint
  }
}

/**
 * Social link from SocialMediaCollector agent
 */
export type TSocialLinkData = {
  url: string | null
  username: string | null
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null
  reasoning: string
  verified: boolean
  followerCount: string | null
}

/**
 * All social links from SocialMediaCollector
 */
export type TSocialLinks = {
  website: TSocialLinkData
  instagram: TSocialLinkData
  facebook: TSocialLinkData
  tiktok: TSocialLinkData
  linkedin: TSocialLinkData
  x: TSocialLinkData
  youtube: TSocialLinkData
  pinterest: TSocialLinkData
  threads: TSocialLinkData
}

/**
 * UI format for social link display/editing
 */
export type SocialLink = {
  id: string
  platform: string
  url: string
  username?: string
}

/**
 * Competitor data - enhanced with detailed analysis fields
 */
export type Competitor = {
  id: string
  name: string
  websiteUrl: string
  description?: string
  strengths?: string
  weaknesses?: string
  uniqueSellingPoints?: string
  pricingStrategy?: 'premium' | 'mid-market' | 'budget' | 'freemium'
  pricingDetails?: string
  targetCustomer?: string
  marketPosition?: 'leader' | 'challenger' | 'niche' | 'emerging'
  estimatedMarketShare?: string
  coreProducts?: string
  keyFeatures?: string
  technologyStack?: string
  threatLevel?: 'low' | 'medium' | 'high'
  threatReasoning?: string
  socialMediaPresence?: string
  contentStrategy?: string
}

/**
 * SWOT Analysis structure
 */
export type SwotAnalysis = {
  strengths: string
  weaknesses: string
  opportunities: string
  threats: string
}

/**
 * Competitor analysis result from CompetitorFinder agent - enhanced
 */
export type CompetitorAnalysisData = {
  competitors: Omit<Competitor, 'id'>[]
  // Market analysis
  marketOverview: string
  marketSize: string
  marketConcentration: string
  competitionType: string
  entryBarriers: string
  industryTrends: string
  // SWOT for target company
  swotAnalysis: SwotAnalysis
  // Strategic recommendations
  positioning: string
  differentiationOpportunities: string
  competitiveAdvantages: string
  competitorResponses: string
  strategicRecommendations: string
}

/**
 * Payload for saving profile
 */
export type SaveProfilePayload = {
  companyName: string
  companyWebsite: string
  companyIndustry: string
  companyRegion: string
  socialLinks: SocialLink[]
  brandData: TBrandData | Record<string, never>
  reportContent: string
  competitors: Omit<Competitor, 'id'>[]
  competitorAnalysis?: CompetitorAnalysisData
}

/**
 * Response from collect profile API
 */
export type CollectProfileResponse = {
  brandData: TBrandData
  socialLinks: TSocialLinks
}

/**
 * Response from save profile API
 */
export type SaveProfileResponse = {
  companyId: string
}
