import { NextRequest, NextResponse } from 'next/server'
import type { CompanyDetails, CollectProfileResponse } from '@/types'
import { dataCollector } from '@/agents/minis/DataCollector'
import { socialMediaCollector } from '@/agents/minis/SocialMediaCollector'

// Increase timeout for AI processing
export const maxDuration = 120

/**
 * POST /api/v1/profile/collect
 * Collects brand data and social links from company website
 * Runs dataCollector + socialMediaCollector agents in parallel
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CompanyDetails

    // Validate required fields
    if (!body.companyName || !body.companyWebsite || !body.companyIndustry) {
      return NextResponse.json(
        {
          message:
            'Missing required fields: companyName, companyWebsite, companyIndustry',
        },
        { status: 400 }
      )
    }

    console.warn('[Profile Collect] Starting collection for:', body.companyName)

    // Run both agents in parallel for speed
    const [brandData, socialLinks] = await Promise.all([
      dataCollector({
        brandName: body.companyName,
        industry: body.companyIndustry,
        region: body.companyRegion || '',
        websiteUrl: body.companyWebsite,
      }),
      socialMediaCollector({
        brandName: body.companyName,
        industry: body.companyIndustry,
        region: body.companyRegion || '',
        websiteUrl: body.companyWebsite,
      }),
    ])

    console.warn('[Profile Collect] Collection complete for:', body.companyName)

    // Build response with defaults for missing data
    const response: CollectProfileResponse = {
      brandData: brandData || {
        companyOverview: {
          companyName: {
            value: body.companyName,
            confidence: 'high',
            source: body.companyWebsite,
            verified: true,
          },
          industry: {
            value: body.companyIndustry,
            confidence: 'high',
            source: body.companyWebsite,
            verified: true,
          },
          founded: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          location: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          mission: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          targetAudience: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          keyDifferentiators: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
        },
        brandDocument: {
          missionStatement: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          visionStatement: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          coreValues: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          brandPromise: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          brandPersonality: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          targetAudience: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
        },
        servicesDocument: {
          coreServicesOverview: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          keyFeaturesAndBenefits: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          pricingStructure: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          servicePackages: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          uniqueValuePropositions: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          implementationProcess: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
        },
        marketAnalysis: {
          marketSizeAndGrowth: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          industryTrends: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          targetMarketSegments: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          marketOpportunities: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          barriersToEntry: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
          regulatoryEnvironment: {
            value: null,
            confidence: 'not_found',
            source: null,
            verified: false,
          },
        },
      },
      socialLinks: socialLinks || {
        website: {
          url: body.companyWebsite,
          username: null,
          confidence: 'high',
          source: 'user input',
          reasoning: 'Provided by user',
          verified: true,
          followerCount: null,
        },
        instagram: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        facebook: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        tiktok: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        linkedin: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        x: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        youtube: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        pinterest: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
        threads: {
          url: null,
          username: null,
          confidence: 'not_found',
          source: null,
          reasoning: 'Not found',
          verified: false,
          followerCount: null,
        },
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[Profile Collect] Error:', error)
    return NextResponse.json(
      { message: 'Failed to collect profile data' },
      { status: 500 }
    )
  }
}
